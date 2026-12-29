// POST /api/contact: valida o formulário, descarta robô pelo campo isca e respeita um teto diário global.
import { buildConfirmationEmail, buildNotificationEmail } from './emailsContato.js';

const CAMPOS = ['name', 'email', 'subject', 'message'];
const TAMANHO_MAXIMO = { name: 100, subject: 200, message: 5000 };

/** Campo que a pessoa não vê (ContactSection.tsx). Se vier preenchido, foi robô. */
export const CAMPO_ISCA = 'confirmar_site';

/** Cada mensagem gera 2 e-mails. Usado quando CONTACT_DAILY_LIMIT falta ou não é um número inteiro. */
export const LIMITE_DIARIO_PADRAO = 40;

export function limiteDiario(valor) {
  return /^\d+$/.test(valor ?? '') ? Number(valor) : LIMITE_DIARIO_PADRAO;
}

const diaEmBrasilia = (data) => data.toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });

/** Conta as mensagens do dia, de todos os IPs somados. Fica na memória: reiniciar o servidor zera a conta. */
export function criarTetoDiario(limite, agora = () => new Date()) {
  let dia = '';
  let usadas = 0;
  return {
    reservar() {
      const hoje = diaEmBrasilia(agora());
      if (hoje !== dia) {
        dia = hoje;
        usadas = 0;
      }
      if (usadas >= limite) return false;
      usadas += 1;
      return true;
    },
    devolver() {
      usadas = Math.max(0, usadas - 1);
    },
  };
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** O texto do erro, ou null se o formulário está certo. */
export function erroDoContato(corpo) {
  if (CAMPOS.some((campo) => corpo[campo] !== undefined && typeof corpo[campo] !== 'string')) {
    return 'Nome, e-mail, assunto e mensagem precisam ser texto';
  }
  if (CAMPOS.some((campo) => !corpo[campo]?.trim())) return 'Todos os campos são obrigatórios';
  if (!isValidEmail(corpo.email)) return 'E-mail inválido';
  if (Object.entries(TAMANHO_MAXIMO).some(([campo, maximo]) => corpo[campo].length > maximo)) {
    return 'Um ou mais campos excedem o tamanho máximo permitido';
  }
  return null;
}

export function criarRotaDeContato({ enviarEmail, teto }) {
  return async (req, res) => {
    const corpo = req.body ?? {};

    const erro = erroDoContato(corpo);
    if (erro) return res.status(400).json({ error: erro });

    // Responde como se tivesse enviado, para o robô não tentar de outro jeito. O aviso no log ajuda a notar engano.
    if (corpo[CAMPO_ISCA]) {
      console.warn('Contato descartado: campo isca preenchido');
      return res.json({ success: true });
    }

    if (!teto.reservar()) {
      console.warn('Contato recusado: teto diário atingido');
      return res.status(429).json({ error: 'O formulário recebeu mensagens demais hoje. Escreva para contato@andreruperto.dev.' });
    }

    const { name, email, subject, message } = corpo;
    let notificada = false;
    try {
      // 1. Notificação para mim
      const { data, error } = await enviarEmail({
        from: 'Portfólio <contato@andreruperto.dev>',
        to: ['contato@andreruperto.dev'],
        replyTo: email,
        subject: `[Portfólio] ${subject}`,
        html: buildNotificationEmail({ name, email, subject, message }),
      });
      if (error) throw error;
      notificada = true;

      // 2. Confirmação para quem escreveu
      const { error: erroDaConfirmacao } = await enviarEmail({
        from: 'André Ruperto <contato@andreruperto.dev>',
        to: [email],
        subject: 'Recebi sua mensagem!',
        html: buildConfirmationEmail(),
      }).catch((falha) => ({ error: falha }));
      if (erroDaConfirmacao) console.error('Erro ao enviar e-mail de confirmação:', erroDaConfirmacao);

      res.json({ success: true, messageId: data.id, confirmationSent: !erroDaConfirmacao });
    } catch (falha) {
      if (!notificada) teto.devolver(); // só conta no teto o que saiu
      console.error('Erro ao enviar e-mail de notificação:', falha);
      res.status(500).json({ error: 'Erro ao enviar mensagem' });
    }
  };
}
