// Modelos dos dois e-mails do formulário de contato.

// HTML escape para prevenir XSS em templates de email
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function buildNotificationEmail({ name, email, subject, message }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br>');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #110F0D; font-family: 'Sora', 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #110F0D; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; width: 100%;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #F97316, #E8553A); padding: 32px 40px; border-radius: 16px 16px 0 0;">
              <h1 style="margin: 0; color: #110F0D; font-size: 22px; font-weight: 700;">Nova mensagem do portfólio</h1>
              <p style="margin: 8px 0 0; color: rgba(17,15,13,0.7); font-size: 14px;">Alguém entrou em contato pelo formulário</p>
            </td>
          </tr>
          <!-- Content -->
          <tr>
            <td style="background-color: #1A1715; padding: 32px 40px; border: 1px solid #332D29; border-top: none;">
              <!-- Nome -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                <tr>
                  <td style="color: #F97316; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; padding-bottom: 8px;">Nome</td>
                </tr>
                <tr>
                  <td style="color: #FAF8F6; font-size: 16px; padding: 14px 16px; background-color: #252019; border-radius: 10px; border-left: 3px solid #F97316;">${safeName}</td>
                </tr>
              </table>
              <!-- Email -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                <tr>
                  <td style="color: #F97316; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; padding-bottom: 8px;">Email</td>
                </tr>
                <tr>
                  <td style="padding: 14px 16px; background-color: #252019; border-radius: 10px; border-left: 3px solid #F97316;">
                    <a href="mailto:${safeEmail}" style="color: #F97316; text-decoration: none; font-size: 16px;">${safeEmail}</a>
                  </td>
                </tr>
              </table>
              <!-- Assunto -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                <tr>
                  <td style="color: #F97316; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; padding-bottom: 8px;">Assunto</td>
                </tr>
                <tr>
                  <td style="color: #FAF8F6; font-size: 16px; padding: 14px 16px; background-color: #252019; border-radius: 10px; border-left: 3px solid #F97316;">${safeSubject}</td>
                </tr>
              </table>
              <!-- Mensagem -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="color: #F97316; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; padding-bottom: 8px;">Mensagem</td>
                </tr>
                <tr>
                  <td style="color: #FAF8F6; font-size: 15px; line-height: 1.7; padding: 16px; background-color: #252019; border-radius: 10px; border-left: 3px solid #F97316;">${safeMessage}</td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color: #1A1715; padding: 20px 40px; border: 1px solid #332D29; border-top: none; border-radius: 0 0 16px 16px; text-align: center;">
              <p style="margin: 0; color: #948C86; font-size: 12px;">Enviado pelo formulário de contato &middot; <a href="https://andreruperto.dev" style="color: #F97316; text-decoration: none;">andreruperto.dev</a></p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// Vai para o endereço que a pessoa digitou, que pode ser de outra pessoa. Por isso não repete nada do formulário:
// com nome, assunto ou mensagem no corpo, o site serviria para mandar texto de terceiros com o meu remetente.
export function buildConfirmationEmail() {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #110F0D; font-family: 'Sora', 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #110F0D; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; width: 100%;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #F97316, #E8553A); padding: 40px; border-radius: 16px 16px 0 0; text-align: center;">
              <h1 style="margin: 0; color: #110F0D; font-size: 24px; font-weight: 700;">Mensagem recebida!</h1>
              <p style="margin: 8px 0 0; color: rgba(17,15,13,0.7); font-size: 14px;">Vou te responder em breve</p>
            </td>
          </tr>
          <!-- Content -->
          <tr>
            <td style="background-color: #1A1715; padding: 36px 40px; border: 1px solid #332D29; border-top: none;">
              <p style="color: #FAF8F6; font-size: 16px; line-height: 1.7; margin: 0 0 20px;">
                Olá!
              </p>
              <p style="color: #C4BBB3; font-size: 15px; line-height: 1.7; margin: 0 0 20px;">
                Recebi sua mensagem e vou te responder em até <strong style="color: #F97316;">24 horas</strong>.
              </p>

              <p style="color: #C4BBB3; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">
                Enquanto isso, dá uma olhada nos meus projetos no portfólio. Quem sabe a gente não constrói algo incrível juntos!
              </p>

              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <a href="https://andreruperto.dev" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #F97316, #E8553A); color: #110F0D; text-decoration: none; border-radius: 10px; font-size: 14px; font-weight: 600;">Ver portfólio</a>
                  </td>
                </tr>
              </table>

              <!-- Assinatura -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 36px; border-top: 1px solid #332D29; padding-top: 24px;">
                <tr>
                  <td>
                    <p style="margin: 0; color: #FAF8F6; font-size: 15px; font-weight: 600;">André Ruperto</p>
                    <p style="margin: 4px 0 0; color: #F97316; font-size: 13px;">Desenvolvedor Full Stack · Python, Node.js e React</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color: #1A1715; padding: 20px 40px; border: 1px solid #332D29; border-top: none; border-radius: 0 0 16px 16px; text-align: center;">
              <p style="margin: 0; color: #948C86; font-size: 12px;">
                <a href="https://andreruperto.dev" style="color: #F97316; text-decoration: none;">andreruperto.dev</a>
                &nbsp;&middot;&nbsp;
                <a href="mailto:contato@andreruperto.dev" style="color: #F97316; text-decoration: none;">contato@andreruperto.dev</a>
              </p>
              <p style="margin: 8px 0 0; color: #6B645E; font-size: 11px;">Este é um e-mail automático de confirmação.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
