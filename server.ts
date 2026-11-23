import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY non configurée sur le serveur.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '1mb' }));

  // 1. Onglet 1: Mode "Pourquoi ?"
  app.post('/api/sos/pourquoi', async (req, res) => {
    try {
      const { question, ageGroup } = req.body;
      if (!question || typeof question !== 'string') {
        return res.status(400).json({ error: 'Veuillez poser une question.' });
      }

      const ai = getAIClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Question de l'enfant (${ageGroup || '6-8 ans'}) : "${question}"`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            "Tu es un pédagogue bienveillant, psychologue pour enfants et conteur de l'écosystème Alphabette. " +
            "Un parent te sollicite pour répondre à une question difficile ou curieuse de son enfant. " +
            "Adapte rigoureusement le vocabulaire, la douceur et la longueur à la tranche d'âge indiquée (3-5 ans : très concret, rassurant et imagé ; 6-8 ans : curieux, logique et bienveillant ; 9-12 ans : précis, nuancé et respectueux de sa maturité). " +
            "Réponds en français avec 3 blocs distincts : " +
            "1. shortAnswer : La réponse courte et apaisante à lire à voix haute tout de suite (2 à 4 phrases). " +
            "2. metaphor : Une métaphore simple du quotidien pour qu'il visualise immédiatement. " +
            "3. followUpTip : L'astuce maligne ou la question-rebond si l'enfant redemande 'Et pourquoi ?'.",
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              shortAnswer: {
                type: Type.STRING,
                description: 'La réponse courte à lire à voix haute à l’enfant.',
              },
              metaphor: {
                type: Type.STRING,
                description: 'La métaphore simple et concrète adaptée à son âge.',
              },
              followUpTip: {
                type: Type.STRING,
                description: 'L’astuce ou pirouette bienveillante si l’enfant redemande "Et pourquoi ?".',
              },
            },
            required: ['shortAnswer', 'metaphor', 'followUpTip'],
          },
        },
      });

      const jsonStr = (response.text ?? '{}').trim();
      const parsed = JSON.parse(jsonStr);
      return res.json(parsed);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Erreur lors de la génération de la réponse.';
      return res.status(500).json({ error: msg });
    }
  });

  // 2. Onglet 2: Histoire du soir interactive (Partie 1 + 2 choix)
  app.post('/api/sos/histoire/start', async (req, res) => {
    try {
      const { childName, companion, dayEvent, duration } = req.body;
      const name = (childName || 'Léo').trim();
      const pet = (companion || 'son petit ours Plume').trim();
      const theme = (dayEvent || 'une belle découverte au parc').trim();
      const mins = duration === '5 min' ? '5 minutes (environ 220 mots pour cette première partie)' : '3 minutes (environ 140 mots pour cette première partie)';

      const ai = getAIClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Crée le début d'une histoire du soir apaisante pour ${name}, accompagné(e) de ${pet}. Événement ou thème du jour : "${theme}". Durée cible totale : ${mins}.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            "Tu es un auteur jeunesse spécialisé dans les contes du soir apaisants (méthode sophrologie douce et narration sensorielle). " +
            "Écris la première moitié de l'histoire en intégrant le prénom de l'enfant, son doudou/animal et l'élément de sa journée transformé en aventure poétique rassurante. " +
            "L'ambiance doit ralentir le rythme cardiaque : lumière tamisée, sons feutrés, douceur. " +
            "Arrête-toi à mi-parcours devant une petite bifurcation douce (sans aucun danger ni peur) et propose exactement 2 choix merveilleux et calmes à l'enfant pour décider de la suite.",
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'Un joli titre poétique pour l’histoire du soir.',
              },
              part1: {
                type: Type.STRING,
                description: 'La première partie de l’histoire (2 à 3 paragraphes aérés), qui s’arrête à un moment de choix doux.',
              },
              choiceA: {
                type: Type.STRING,
                description: 'Premier choix court et imagé proposé à l’enfant (ex: "Ouvrir la petite porte qui brille doucement").',
              },
              choiceB: {
                type: Type.STRING,
                description: 'Second choix court et imagé proposé à l’enfant (ex: "Suivre le petit hérisson sur le sentier de mousse").',
              },
            },
            required: ['title', 'part1', 'choiceA', 'choiceB'],
          },
        },
      });

      const jsonStr = (response.text ?? '{}').trim();
      const parsed = JSON.parse(jsonStr);
      return res.json(parsed);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Erreur lors de la création de l’histoire.';
      return res.status(500).json({ error: msg });
    }
  });

  // 2b. Onglet 2: Fin de l'histoire selon le choix de l'enfant
  app.post('/api/sos/histoire/end', async (req, res) => {
    try {
      const { childName, companion, part1, chosenOption } = req.body;
      if (!part1 || !chosenOption) {
        return res.status(400).json({ error: 'Contexte de l’histoire manquant.' });
      }

      const ai = getAIClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Voici le début de l'histoire pour ${childName || 'l’enfant'} et ${companion || 'son compagnon'} :\n"${part1}"\n\nL'enfant a choisi : "${chosenOption}". Écris la suite et la fin très apaisante de l'histoire.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            "Tu es un conteur du soir. Écris la seconde moitié et la conclusion de l'histoire en suivant le choix de l'enfant. " +
            "Le rythme doit devenir de plus en plus lent, enveloppant et propice au sommeil (bâillements doux, paupières lourdes, étoiles qui veillent, respiration calme). " +
            "Termine par un petit rituel de bonne nuit rassurant en une phrase.",
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              part2: {
                type: Type.STRING,
                description: 'La suite et fin apaisante de l’histoire (2 paragraphes doux).',
              },
              goodnightWhisper: {
                type: Type.STRING,
                description: 'Une phrase finale à murmurer à l’enfant pour lui souhaiter une douce nuit.',
              },
            },
            required: ['part2', 'goodnightWhisper'],
          },
        },
      });

      const jsonStr = (response.text ?? '{}').trim();
      const parsed = JSON.parse(jsonStr);
      return res.json(parsed);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Erreur lors de la génération de la fin de l’histoire.';
      return res.status(500).json({ error: msg });
    }
  });

  // 3. Onglet 3: Boîte "Anti-Crises" par le jeu
  app.post('/api/sos/anticrise', async (req, res) => {
    try {
      const { situation, ageGroup } = req.body;
      if (!situation || typeof situation !== 'string') {
        return res.status(400).json({ error: 'Veuillez décrire la situation.' });
      }

      const ai = getAIClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Situation tendue avec un enfant (${ageGroup || '3-8 ans'}) : "${situation}"`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            "Tu es coach en parentalité positive et ludique (inspiration Filliozat / Faber & Mazlish / Lawrence Cohen - Playful Parenting). " +
            "Le parent fait face à un blocage ou une crise imminente et veut éviter de crier. " +
            "Donne instantanément 2 approches ludiques ultra-concrètes de 30 secondes (1 mini-défi chronométré ou sensoriel + 1 jeu de rôle / inversion des rôles) avec la phrase exacte à prononcer tout de suite.",
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              calmingBreath: {
                type: Type.STRING,
                description: 'Un rappel flash en 1 phrase pour apaiser le parent en 3 secondes avant de parler.',
              },
              challengeTitle: {
                type: Type.STRING,
                description: 'Titre accrocheur de l’Approche 1 (Le Mini-Défi 30 secondes).',
              },
              challengeScript: {
                type: Type.STRING,
                description: 'Ce qu’il faut faire et la phrase exacte à dire à l’enfant avec enthousiasme.',
              },
              roleplayTitle: {
                type: Type.STRING,
                description: 'Titre accrocheur de l’Approche 2 (Le Jeu de Rôle / Humour).',
              },
              roleplayScript: {
                type: Type.STRING,
                description: 'La mise en scène ludique de 30 secondes et la réplique exacte à jouer.',
              },
              whyItWorks: {
                type: Type.STRING,
                description: 'Explication rassurante en 1 phrase sur le mécanisme émotionnel débloqué chez l’enfant.',
              },
            },
            required: [
              'calmingBreath',
              'challengeTitle',
              'challengeScript',
              'roleplayTitle',
              'roleplayScript',
              'whyItWorks',
            ],
          },
        },
      });

      const jsonStr = (response.text ?? '{}').trim();
      const parsed = JSON.parse(jsonStr);
      return res.json(parsed);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Erreur lors de la génération des astuces anti-crise.';
      return res.status(500).json({ error: msg });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Serveur Papa/Maman SOS démarré sur http://0.0.0.0:${PORT}`);
  });
}

startServer();
