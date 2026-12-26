import React, { useState } from 'react';
import ScrollReveal from './ScrollReveal';

const GithubActivity: React.FC = () => {
  const username = 'AndreRuperto';
  // Cores do site no cartão do serviço externo (ele só aceita hex na URL): superfície, brasa e textos dos tokens.
  const cores = 'background=1a1513&ring=fe7e29&fire=fe7e29&currStreakLabel=fe7e29&currStreakNum=eae7e5&sideNums=eae7e5&sideLabels=aaa39f&dates=aaa39f&stroke=3f3732&hide_border=true';
  // O gráfico de atividade (github-readme-activity-graph) saiu em 12/2026: o serviço passou a responder 402.

  const [showStreak, setShowStreak] = useState(true);
  const [showSnake, setShowSnake] = useState(true);

  return (
    <section className="w-full py-16 px-4 bg-background">
      <div className="max-w-6xl mx-auto">
        <ScrollReveal>
          <div className="text-center mb-16">
            <span className="section-title">GitHub</span>
            <h2 className="heading-md">
              Atividade no <span className="text-gradient">GitHub</span>
            </h2>
          </div>
        </ScrollReveal>

        <div className="flex flex-col items-center gap-8">
          {showStreak && (
            <ScrollReveal delay={100}>
              <div className="w-full max-w-2xl glass rounded-lg p-4 hover-lift">
                <a
                  href="https://git.io/streak-stats"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src={`https://randolph-santos.vercel.app?user=${username}&${cores}`}
                    alt="Sequência de contribuições no GitHub"
                    className="w-full rounded-lg"
                    onError={() => setShowStreak(false)}
                  />
                </a>
              </div>
            </ScrollReveal>
          )}

          {showSnake && (
            <ScrollReveal delay={200}>
              <div className="w-full mt-8 glass rounded-lg p-6">
                <img
                  src={`https://raw.githubusercontent.com/${username}/${username}/output/github-contribution-grid.svg`}
                  alt="Grade de contribuições do GitHub, animada"
                  className="w-full"
                  onError={() => setShowSnake(false)}
                />
              </div>
            </ScrollReveal>
          )}
        </div>
      </div>
    </section>
  );
};

export default GithubActivity;