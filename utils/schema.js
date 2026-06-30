import { pgTable, serial, text, varchar, integer } from "drizzle-orm/pg-core";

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
  createdAt: varchar('createdAt')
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
