import { pgTable, serial, text, varchar, integer, index } from "drizzle-orm/pg-core";

export const MockInterview = pgTable('mockInterview', {
  id: serial("id").primaryKey(),
  jsonMockResp: text("jsonMockResp").notNull(),
  jobPosition: varchar("jobPosition").notNull(),
  jobDesc: varchar("jobDesc").notNull(),
  jobExperience: varchar("jobExperience").notNull(),
  createdBy: varchar("createdBy").notNull(),
  createdAt: varchar("createdAt"),
  mockId: varchar("mockId").notNull(),
  // Evolved Pro columns
  company: varchar("company"),
  difficulty: varchar("difficulty"),
  interviewType: varchar("interviewType"),
  duration: integer("duration"),
  numQuestions: integer("numQuestions")
}, (table) => {
  return {
    createdByMockIdx: index("created_by_mock_idx").on(table.createdBy),
    mockIdIdx: index("mock_id_idx").on(table.mockId)
  };
});


export const UserAnswer = pgTable('useAnswer', {
  id: serial('id').primaryKey(),
  mockIdRef: varchar("mockId").notNull(),
  question: varchar('question').notNull(),
  correctAns: text('correctAns'),
  userAns: text('userAns'),
  feedback: text('feedback'),
  rating: varchar('rating'),
  userEmail: varchar('userEmail'),
  createdAt: varchar('createdAt'),
  // Evolved Pro columns
  language: varchar("language"),
  codeFeedback: text("codeFeedback")
}, (table) => {
  return {
    mockIdRefIdx: index("mock_id_ref_idx").on(table.mockIdRef),
    userEmailAnsIdx: index("user_email_ans_idx").on(table.userEmail)
  };
});

export const UserResume = pgTable('userResume', {
  id: serial('id').primaryKey(),
  userEmail: varchar('userEmail').notNull(),
  resumeName: varchar('resumeName').notNull(),
  parsedText: text('parsedText'),
  atsScore: integer('atsScore'),
  resumeScore: integer('resumeScore'),
  missingSkills: text('missingSkills'), // Store as JSON array string
  improvementSuggestions: text('improvementSuggestions'), // Store as JSON array string
  interviewQuestions: text('interviewQuestions'), // Store as JSON array string
  createdAt: varchar('createdAt'),
  resumeHash: varchar('resumeHash'),
  resumeSummary: text('resumeSummary'),
  strengths: text('strengths'), // Store as JSON array string
  weaknesses: text('weaknesses'), // Store as JSON array string
  careerAdvice: text('careerAdvice'),
  learningRoadmap: text('learningRoadmap'), // Store as JSON array string
  recommendedCertifications: text('recommendedCertifications'), // Store as JSON array string
  
  // Parsed Resume Sections (Phase 2)
  extractedSkills: text('extractedSkills'),
  extractedTech: text('extractedTech'),
  extractedExperience: text('extractedExperience'),
  extractedProjects: text('extractedProjects'),
  extractedEducation: text('extractedEducation')
}, (table) => {
  return {
    userEmailResumeIdx: index("user_email_resume_idx").on(table.userEmail),
    resumeHashIdx: index("resume_hash_idx").on(table.resumeHash)
  };
});

export const UserStats = pgTable('userStats', {
  id: serial('id').primaryKey(),
  userEmail: varchar('userEmail').notNull().unique(),
  xp: integer('xp').default(0),
  streak: integer('streak').default(0),
  level: integer('level').default(1),
  lastActiveDate: varchar('lastActiveDate'),
  badges: text('badges'), // Store as JSON array string
  skills: text('skills'), // Store as JSON array string
  education: text('education'), // Store as JSON array string
  achievements: text('achievements') // Store as JSON array string
});

