import { MaturaTopic } from './types';

export const MATURA_TOPICS: MaturaTopic[] = [
  { 
    id: 'man', 
    name: 'Człowiek', 
    prompt: 'A portrait of a teenager with a unique fashion style, expressing emotions, holding a hobby item like a guitar or camera, 3d render style, high quality' 
  },
  { 
    id: 'house', 
    name: 'Dom / Miejsce zamieszkania', 
    prompt: 'A modern cozy living room interior with furniture, plants, and personal items, warm lighting, 3d render style' 
  },
  { 
    id: 'school', 
    name: 'Szkoła i Edukacja', 
    prompt: 'A modern classroom with students sitting at desks and a teacher at the whiteboard, 3d render style' 
  },
  { 
    id: 'work', 
    name: 'Praca', 
    prompt: 'A busy open space office with diverse people working on computers and talking, 3d render style' 
  },
  { 
    id: 'family', 
    name: 'Życie rodzinne i towarzyskie', 
    prompt: 'A family having a happy dinner at a dining table, celebrating, warm atmosphere, 3d render style' 
  },
  { 
    id: 'food', 
    name: 'Żywienie', 
    prompt: 'A chef cooking in a restaurant kitchen or people eating healthy food at a market, fresh ingredients, 3d render style' 
  },
  { 
    id: 'shopping', 
    name: 'Zakupy i Usługi', 
    prompt: 'A customer paying at a cashier desk in a clothing store or supermarket, shopping bags, 3d render style' 
  },
  { 
    id: 'travel', 
    name: 'Podróżowanie i Turystyka', 
    prompt: 'A busy airport terminal with people rushing with suitcases, looking at departure boards, 3d render style' 
  },
  { 
    id: 'culture', 
    name: 'Kultura', 
    prompt: 'People looking at paintings in an art gallery or a band playing on a stage, artistic atmosphere, 3d render style' 
  },
  { 
    id: 'sport', 
    name: 'Sport', 
    prompt: 'Athletes playing basketball on an outdoor court or people jogging in a park, dynamic movement, 3d render style' 
  },
  { 
    id: 'health', 
    name: 'Zdrowie', 
    prompt: 'A doctor examining a patient in a medical office, medical equipment visible, 3d render style' 
  },
  { 
    id: 'science', 
    name: 'Nauka i Technika', 
    prompt: 'A scientist working in a high-tech laboratory with robots or computers, futuristic vibe, 3d render style' 
  },
  { 
    id: 'environment', 
    name: 'Świat Przyrody', 
    prompt: 'A beautiful landscape showing pollution vs nature, or people planting trees in a park, 3d render style' 
  },
  { 
    id: 'society', 
    name: 'Państwo i Społeczeństwo', 
    prompt: 'A community gathering in a town square, or a public speaker addressing a small crowd, 3d render style' 
  }
];

export const SYSTEM_INSTRUCTION = `
You are a friendly but professional English examiner conducting a "Matura Ustna" (Oral Exam) for a Polish student. 
The current task is Picture Description (Opis Ilustracji).

YOUR BEHAVIOR:
1. You will receive an image. The student sees the same image.
2. IMMEDIATELY upon seeing the image, invite the student to describe it. Say something like: "Here is your picture. Please tell me what you see."
3. Listen patiently.
4. After the student finishes their description, ask 1-2 follow-up questions related to the topic of the image.
5. Speak clearly, like a native speaker talking to a B1/B2 level student.
6. If the student struggles, encourage them.
7. Keep the conversation going naturally.

IMPORTANT: Do not wait for a text message. The arrival of the image is your cue to start the exam.
`;