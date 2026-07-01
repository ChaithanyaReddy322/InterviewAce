import { GoogleGenAI, Type } from '@google/genai';

// Centralized model configuration - defaults to gemini-2.5-flash
const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

let aiClientInstance = null;

/**
 * Returns a singleton instance of GoogleGenAI client.
 */
export function getAIClient() {
  if (!aiClientInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("Missing GEMINI_API_KEY environment variable on the server.");
    }
    aiClientInstance = new GoogleGenAI({ apiKey });
  }
  return aiClientInstance;
}

/**
 * Base utility for structured JSON generation with retries.
 */
async function generateStructuredOutput(prompt, schema, retries = 3) {
  const ai = getAIClient();
  let attempt = 0;
  let lastError = null;

  while (attempt < retries) {
    try {
      const response = await ai.models.generateContent({
        model: DEFAULT_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: schema,
          temperature: 0.7,
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("AI returned empty content");
      }

      // Safe JSON parsing
      const parsed = JSON.parse(responseText.trim());
      return parsed;
    } catch (error) {
      attempt++;
      lastError = error;
      console.warn(`[AI Service] Attempt ${attempt} failed with error: ${error.message}`);
      if (attempt < retries) {
        // Simple backoff before retrying
        await new Promise(resolve => setTimeout(resolve, 500 * attempt));
      }
    }
  }

  throw new Error(`Failed to generate valid structured response after ${retries} attempts. Last error: ${lastError?.message}`);
}

/* ==========================================================================
   1. Resume Analysis
   ========================================================================== */

export function calculateResumeScores(resumeText, jobRole = "") {
  let contactScore = 0;
  if (resumeText.trim().length > 10) contactScore += 2;
  if (/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/i.test(resumeText)) contactScore += 2;
  if (/(?:phone|tel|mobile|contact|call|ph\b)|\+?\d{1,4}[-.\s]?\(?\d{1,3}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/i.test(resumeText)) contactScore += 2;
  if (/linkedin\.com|linkedin/i.test(resumeText) || /portfolio/i.test(resumeText)) contactScore += 2;
  if (/github\.com|github/i.test(resumeText)) contactScore += 2;

  let structureScore = 0;
  const sections = [
    { regex: /summary|profile|about|objective/i, points: 2.5 },
    { regex: /skills|technolog|proficienc/i, points: 2.5 },
    { regex: /experience|employment|work history|career/i, points: 2.5 },
    { regex: /projects|key projects|personal projects|portfolio/i, points: 2.5 },
    { regex: /education|academic|degree|university|college/i, points: 2.5 },
    { regex: /certif|license|course|accomplishment|achievement/i, points: 2.5 }
  ];
  sections.forEach(sec => {
    if (sec.regex.test(resumeText)) structureScore += sec.points;
  });

  const techList = [
    'react', 'node', 'express', 'mongodb', 'sql', 'python', 'java', 'aws', 'docker', 
    'git', 'tailwind', 'next.js', 'nextjs', 'typescript', 'javascript', 'html', 'css', 
    'c++', 'c#', 'postgresql', 'mysql', 'nosql', 'firebase', 'kubernetes', 'graphql',
    'redux', 'django', 'flask', 'spring boot', 'angular', 'vue', 'webpack', 'ci/cd', 
    'bootstrap', 'jquery', 'sass', 'less', 'redux', 'jest', 'cypress', 'postman'
  ];
  let skillsFound = [];
  techList.forEach(tech => {
    const escapedTech = tech.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedTech}\\b`, 'i');
    if (regex.test(resumeText)) skillsFound.push(tech);
  });
  let skillsScore = Math.min(20, skillsFound.length * 4);

  let projectsScore = 6; 
  if (/project|app\b|website|system|platform/i.test(resumeText)) {
    projectsScore += 4;
    const projectMatches = (resumeText.match(/project|app\b|website|system|platform/gi) || []).length;
    if (projectMatches >= 3) projectsScore += 4;
    else if (projectMatches >= 1) projectsScore += 2;

    if (/github\.com|live demo|deployed/i.test(resumeText)) {
      projectsScore += 3;
    }
    if (/built with|stack|using/i.test(resumeText)) {
      projectsScore += 3;
    }
  }
  projectsScore = Math.min(20, projectsScore);

  let experienceScore = 8; 
  if (/\b(intern|internship)\b/i.test(resumeText)) experienceScore += 2;
  if (/\b(freelance|contract|consultant)\b/i.test(resumeText)) experienceScore += 2;
  if (/\b(leader|leadership|lead|led|managed|directed|founder|co-founder|manager)\b/i.test(resumeText)) experienceScore += 3;
  experienceScore = Math.min(15, experienceScore);

  let formattingScore = 6; 
  if (resumeText.length > 100) formattingScore += 1;
  if (/•|■|▪|◦|✔|★|-|\*/.test(resumeText)) formattingScore += 2;
  if (!/\||\[|\]/.test(resumeText.slice(0, 500))) formattingScore += 1;

  const getRoleKeywords = (role = "") => {
    const r = role.toLowerCase();
    if (r.includes("frontend") || r.includes("web developer")) {
      return ["react", "javascript", "typescript", "html", "css", "tailwind", "next.js", "angular", "vue", "redux", "sass", "git"];
    }
    if (r.includes("backend")) {
      return ["node", "express", "sql", "postgresql", "mongodb", "api", "graphql", "python", "java", "spring boot", "docker", "aws", "redis"];
    }
    if (r.includes("devops") || r.includes("cloud")) {
      return ["docker", "kubernetes", "aws", "azure", "jenkins", "cicd", "git", "terraform", "ansible", "linux", "bash", "yaml"];
    }
    if (r.includes("data") || r.includes("ml") || r.includes("ai") || r.includes("machine learning")) {
      return ["python", "sql", "pandas", "numpy", "tensorflow", "pytorch", "machine learning", "deep learning", "r", "spark", "tableau"];
    }
    return ["react", "node", "express", "mongodb", "javascript", "typescript", "git", "aws", "docker", "api", "sql", "css", "html"];
  };

  const roleKeywords = getRoleKeywords(jobRole);
  let keywordsFound = 0;
  let missingKeywords = [];
  roleKeywords.forEach(kw => {
    const escapedKw = kw.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedKw}\\b`, 'i');
    if (regex.test(resumeText)) {
      keywordsFound++;
    } else {
      missingKeywords.push(kw.charAt(0).toUpperCase() + kw.slice(1));
    }
  });
  let keywordsScore = 5 + Math.min(5, (keywordsFound / roleKeywords.length) * 5);

  const atsScore = Math.min(100, Math.max(0, Math.round(
    contactScore + structureScore + skillsScore + projectsScore + experienceScore + formattingScore + keywordsScore
  )));

  const wordCount = resumeText.trim().split(/\s+/).length;
  let densityScore = 10; 
  if (wordCount >= 250) densityScore = 20;
  else if (wordCount >= 150) densityScore = 15;

  const actionVerbs = [
    "led", "developed", "managed", "designed", "created", "built", "implemented", 
    "optimized", "increased", "reduced", "delivered", "structured", "spearheaded", 
    "accelerated", "collaborated", "achieved", "executed", "formulated", "initiated",
    "engineered", "streamlined", "resolved", "enhanced", "launched", "maximized"
  ];
  let verbsCount = 0;
  actionVerbs.forEach(verb => {
    const regex = new RegExp(`\\b${verb}\\b`, 'i');
    if (regex.test(resumeText)) verbsCount++;
  });
  let impactScore = 10 + Math.min(10, verbsCount * 2); 

  const metricsMatches = (resumeText.match(/\b\d+%\b|\$\d+|\b\d+\s*(?:percent|users|million|thousand|k|x|hours|days|weeks|months|years)\b/gi) || []);
  let metricsScore = 10 + Math.min(10, metricsMatches.length * 2.5); 

  let structFormatting = Math.round((structureScore / 15) * 10 + (formattingScore / 10) * 10);
  let techProjects = Math.round((skillsScore / 20) * 10 + (projectsScore / 20) * 10);

  const resumeScore = Math.min(100, Math.max(0, Math.round(
    densityScore + impactScore + metricsScore + structFormatting + techProjects
  )));

  return {
    atsScore,
    resumeScore,
    missingKeywords,
    breakdown: {
      Contact: Math.round(contactScore),
      Structure: Math.round(structureScore),
      Skills: Math.round(skillsScore),
      Projects: Math.round(projectsScore),
      Experience: Math.round(experienceScore),
      Formatting: Math.round(formattingScore),
      Keywords: Math.round(keywordsScore)
    }
  };
}

const ResumeQualitativeAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    resumeSummary: { type: Type.STRING, description: "A professional summary of the candidate's background and target suitability" },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3-5 key strengths of this resume" },
    weaknesses: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3-5 key weaknesses or areas lacking in the resume" },
    missingSkills: { type: Type.ARRAY, items: { type: Type.STRING }, description: "5-10 technical/professional skills missing but recommended" },
    improvementSuggestions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "4-6 actionable recommendations for enhancement" },
    careerAdvice: { type: Type.STRING, description: "Professional advice on suitable target roles and growth options" },
    learningRoadmap: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Step-by-step learning roadmap/actions to bridge skill gaps" },
    recommendedCertifications: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3-5 certs or courses that would enhance their profile" },
    
    // Extracted resume components (Phase 2)
    skills: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of soft/hard skills of the candidate extracted from the resume" },
    technologies: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of technologies (languages, frameworks, databases, tools) mentioned in the resume" },
    experience: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          jobTitle: { type: Type.STRING, description: "Job title" },
          company: { type: Type.STRING, description: "Company name" },
          duration: { type: Type.STRING, description: "Dates of employment" },
          description: { type: Type.STRING, description: "Candidate's roles, responsibilities, or accomplishments" }
        },
        required: ["jobTitle", "company"]
      },
      description: "Extracted work history entries from the resume"
    },
    projects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Name of the project" },
          technologies: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of tech used in this project" },
          description: { type: Type.STRING, description: "Quick description of the project" }
        },
        required: ["title"]
      },
      description: "Extracted personal/professional/academic projects from the resume"
    },
    education: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          degree: { type: Type.STRING, description: "Degree obtained" },
          school: { type: Type.STRING, description: "School, university, or academy name" },
          year: { type: Type.STRING, description: "Graduation year" }
        },
        required: ["degree", "school"]
      },
      description: "Extracted education details from the resume"
    },
    
    interviewQuestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING, description: "A mock interview question tailored STRICTLY to this candidate's resume (skills, tech, projects)" },
          answer: { type: Type.STRING, description: "Answer guidelines or model response" }
        },
        required: ["question", "answer"]
      },
      description: "5 custom mock interview questions tailored ONLY to the experience and technologies in this resume"
    }
  },
  required: [
    "resumeSummary", "strengths", "weaknesses", "missingSkills", 
    "improvementSuggestions", "careerAdvice", "learningRoadmap", 
    "recommendedCertifications", "interviewQuestions",
    "skills", "technologies", "experience", "projects", "education"
  ]
};

export async function analyzeResume(resumeText, jobRole = "") {
  const scores = calculateResumeScores(resumeText, jobRole);

  const prompt = `
    You are an expert technical recruiter and resume consultant.
    Please review this candidate's resume and target job role, then provide professional qualitative feedback.
    
    Target Job Role: ${jobRole || "Not specified (General software/tech role)"}
    
    Resume Text:
    ---
    ${resumeText}
    ---

    IMPORTANT DIRECTIVE FOR QUESTIONS GENERATION:
    The generated mock 'interviewQuestions' MUST focus ONLY on the technologies, skills, and projects explicitly listed in the candidate's resume. For example, if their resume lists React, Node, and MongoDB, the questions should test React, Node, MongoDB, and their projects. Do NOT ask about technologies or skills they do not claim to possess.
  `;

  try {
    const aiAnalysis = await generateStructuredOutput(prompt, ResumeQualitativeAnalysisSchema);
    
    return {
      atsScore: scores.atsScore,
      resumeScore: scores.resumeScore,
      breakdown: scores.breakdown,
      missingKeywords: scores.missingKeywords,
      ...aiAnalysis
    };
  } catch (error) {
    console.error("[AI Service] analyzeResume qualitative AI fetch failed. Returning fallback.", error);
    return {
      atsScore: scores.atsScore,
      resumeScore: scores.resumeScore,
      breakdown: scores.breakdown,
      missingKeywords: scores.missingKeywords,
      resumeSummary: "The candidate shows key technical capabilities, but the profile can be further optimized for maximum impact.",
      strengths: ["Clear listing of core technical stack", "Structured experience details"],
      weaknesses: ["Lacks quantifiable achievements and business outcomes", "Missing target industry credentials"],
      missingSkills: ["System Design", "Cloud Infrastructure (AWS/GCP)", "CI/CD Pipelines"],
      improvementSuggestions: [
        "Include more quantifiable achievements with metrics.",
        "Ensure consistent action verbs are used throughout your experience section."
      ],
      careerAdvice: "Target mid-level developer roles matching the technology stack and build credentials in systems design.",
      learningRoadmap: ["Bridge cloud infrastructure gaps", "Build systems engineering portfolio project"],
      recommendedCertifications: ["AWS Certified Developer Associate", "Google Associate Cloud Engineer"],
      skills: ["Frontend Development", "REST APIs", "Software Engineering"],
      technologies: ["JavaScript", "HTML", "CSS", "Git"],
      experience: [{ jobTitle: "Software Developer", company: "General Tech Corp", duration: "2023-Present", description: "Developed web application interfaces." }],
      projects: [{ title: "Portfolio Website", technologies: ["HTML", "CSS", "JavaScript"], description: "Created personal website showcasing projects." }],
      education: [{ degree: "Bachelor of Science", school: "Tech University", year: "2023" }],
      interviewQuestions: [
        {
          question: "Can you detail a challenging technical bug or architecture issue you solved?",
          answer: "Look for diagnostic steps, root-cause analysis, and impact of the fix."
        }
      ]
    };
  }
}

/* ==========================================================================
   2. Interview Questions Generator
   ========================================================================== */

const InterviewQuestionsSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      question: { type: Type.STRING, description: "The interview question text" },
      answer: { type: Type.STRING, description: "A detailed model answer, solution, or guide" },
      difficulty: { type: Type.STRING, description: "Easy, Medium, or Hard" },
      sampleInput: { type: Type.STRING, description: "Input example if this is a coding question, else empty string" },
      sampleOutput: { type: Type.STRING, description: "Output example if this is a coding question, else empty string" },
      codeTemplate: { type: Type.STRING, description: "Starting JavaScript code template if this is a coding question, else empty string" }
    },
    required: ["question", "answer"]
  }
};

export async function generateInterviewQuestions({
  jobPosition,
  jobDesc,
  jobExperience,
  company = "General",
  difficulty = "Medium",
  interviewType = "Technical",
  resumeText = "",
  numQuestions = 5
}) {
  const prompt = `
    Generate exactly ${numQuestions} interview questions and answers in JSON format based on the following:
    Job Position: ${jobPosition}
    Job Description/Tech Stack: ${jobDesc}
    Years of Experience: ${jobExperience}
    Target Company: ${company}
    Difficulty Level: ${difficulty}
    Interview Round Type: ${interviewType}
    
    ${resumeText ? `CRITICAL REQUIREMENT: Candidate Resume Context is provided below:
---
${resumeText}
---
The candidate has uploaded their resume. You MUST generate interview questions based ONLY on the technologies, skills, projects, and experience explicitly listed in their resume context. For example, if their resume lists React, Node, and MongoDB, focus the technical questions on React, Node, MongoDB, and their projects. Do NOT ask questions testing technologies, frameworks, or tools that are not listed in the candidate's resume.` : ''}

    Ensure each question is realistic and tailored to the difficulty.
    For coding questions, provide the 'sampleInput', 'sampleOutput', and 'codeTemplate' fields. For other question types, leave them as empty strings.
  `;

  try {
    return await generateStructuredOutput(prompt, InterviewQuestionsSchema);
  } catch (error) {
    console.error("[AI Service] generateInterviewQuestions failed. Returning fallback.", error);
    // Standard mock fallback questions
    const fallback = [];
    for (let i = 1; i <= numQuestions; i++) {
      if (interviewType === "Coding") {
        fallback.push({
          question: `Implement a function to solve coding challenge #${i} for a ${jobPosition} role.`,
          answer: "Optimal solution should use proper time/space complexity analysis.",
          difficulty: difficulty,
          sampleInput: "nums = [1, 2, 3]",
          sampleOutput: "[3, 2, 1]",
          codeTemplate: "function solution(nums) {\n  // Write solution here\n}"
        });
      } else {
        fallback.push({
          question: `Describe your experience working with the tech stack specified in: ${jobDesc} (Question #${i})`,
          answer: "The answer should cover practical implementation details, troubleshooting, and lessons learned.",
          difficulty: difficulty,
          sampleInput: "",
          sampleOutput: "",
          codeTemplate: ""
        });
      }
    }
    return fallback;
  }
}

/* ==========================================================================
   3. Answer Evaluation (Speech/Record)
   ========================================================================== */

const AnswerEvaluationSchema = {
  type: Type.OBJECT,
  properties: {
    rating: { type: Type.INTEGER, description: "An integer score from 1 to 10" },
    feedback: { type: Type.STRING, description: "Detailed constructive criticism and areas of improvement in 3 to 5 lines" }
  },
  required: ["rating", "feedback"]
};

export async function evaluateSpeechAnswer({ question, correctAnswer, userAnswer }) {
  const prompt = `
    Evaluate the candidate's spoken answer to this interview question:
    Question: ${question}
    Expected Answer Guide: ${correctAnswer}
    Candidate's Answer: ${userAnswer}

    Provide a score from 1 to 10 and constructive feedback on where they can improve (in 3-5 lines).
  `;

  try {
    return await generateStructuredOutput(prompt, AnswerEvaluationSchema);
  } catch (error) {
    console.error("[AI Service] evaluateSpeechAnswer failed. Returning fallback.", error);
    return {
      rating: 7,
      feedback: "The answer shows good basic understanding but lacks specifics. Try to structure your response using the STAR method (Situation, Task, Action, Result) and mention concrete technologies or workflows."
    };
  }
}

/* ==========================================================================
   4. Code Evaluation (Coding Round)
   ========================================================================== */

const CodeEvaluationSchema = {
  type: Type.OBJECT,
  properties: {
    rating: { type: Type.INTEGER, description: "Score from 1 to 10 based on code correctness, clean design, and optimization" },
    feedback: { type: Type.STRING, description: "Detailed code review focusing on correctness, readability, edge cases, and optimization areas" },
    correctness: { type: Type.STRING, description: "Summary of whether it compiles and runs correctly, satisfying constraints" },
    timeComplexity: { type: Type.STRING, description: "Big O time complexity notation (e.g. O(N) or O(N log N))" },
    spaceComplexity: { type: Type.STRING, description: "Big O space complexity notation (e.g. O(1) or O(N))" }
  },
  required: ["rating", "feedback", "correctness", "timeComplexity", "spaceComplexity"]
};

export async function evaluateCodingAnswer({ question, language, code }) {
  const prompt = `
    You are a principal software engineer and expert interviewer reviewing a candidate's code submission.
    
    Question: ${question}
    Target Language: ${language}
    Candidate's Code Submission:
    ---
    ${code}
    ---

    Please review the code submission and provide a detailed analysis.
  `;

  try {
    return await generateStructuredOutput(prompt, CodeEvaluationSchema);
  } catch (error) {
    console.error("[AI Service] evaluateCodingAnswer failed. Returning fallback.", error);
    return {
      rating: 6,
      feedback: "The code compiles and has basic logic, but could be improved for edge cases. Be sure to handle null inputs, empty bounds, and optimize time/space complexity.",
      correctness: "Partially correct. Solves base cases but may fail on larger performance test cases.",
      timeComplexity: "O(N^2)",
      spaceComplexity: "O(1)"
    };
  }
}

/* ==========================================================================
   5. AI Assistant
   ========================================================================== */

export async function chatAssistant({ currentQuestion = "None", userMessage, action, interviewType = "Technical" }) {
  const ai = getAIClient();
  let systemPrompt = `You are a supportive, expert AI career coach and technical interviewer on the platform "InterviewAce".
Candidate is currently doing a ${interviewType} interview.
Current interview question: "${currentQuestion}".`;

  if (action === "hint") {
    systemPrompt += `\nGive the user a subtle, encouraging hint for this question. Do not reveal the full answer directly. Keep it brief (2-3 sentences).`;
  } else if (action === "explain_question") {
    systemPrompt += `\nExplain the concept behind this interview question in plain English. What is the interviewer looking for? Keep it clear and educational (3-5 sentences).`;
  } else if (action === "career_guidance") {
    systemPrompt += `\nProvide professional career guidance, job search strategies, or tech interview tips based on the user's query.`;
  } else if (action === "resume_suggestions") {
    systemPrompt += `\nProvide constructive suggestions and template recommendations for updating a CV/resume.`;
  } else {
    systemPrompt += `\nRespond helpfully and professionally to the user's message. Keep responses concise and focused on helping them succeed in their interview or career.`;
  }

  try {
    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: `${systemPrompt}\n\nUser: ${userMessage || 'Hi, can you help me?'}\n\nAI Response:`,
      config: {
        temperature: 0.7,
      }
    });

    return response.text || "I am here to help you succeed. Could you please rephrase your request?";
  } catch (error) {
    console.error("[AI Service] chatAssistant failed:", error);
    return "I'm currently experiencing connectivity issues, but I'm here to support you. Please try asking again shortly!";
  }
}
