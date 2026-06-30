CREATE TABLE IF NOT EXISTS "mockInterview" (
	"id" serial PRIMARY KEY NOT NULL,
	"jsonMockResp" text NOT NULL,
	"jobPosition" varchar NOT NULL,
	"jobDesc" varchar NOT NULL,
	"jobExperience" varchar NOT NULL,
	"createdBy" varchar NOT NULL,
	"createdAt" varchar,
	"mockId" varchar NOT NULL,
	"company" varchar,
	"difficulty" varchar,
	"interviewType" varchar,
	"duration" integer,
	"numQuestions" integer
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "useAnswer" (
	"id" serial PRIMARY KEY NOT NULL,
	"mockId" varchar NOT NULL,
	"question" varchar NOT NULL,
	"correctAns" text,
	"userAns" text,
	"feedback" text,
	"rating" varchar,
	"userEmail" varchar,
	"createdAt" varchar,
	"language" varchar,
	"codeFeedback" text
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "userResume" (
	"id" serial PRIMARY KEY NOT NULL,
	"userEmail" varchar NOT NULL,
	"resumeName" varchar NOT NULL,
	"parsedText" text,
	"atsScore" integer,
	"resumeScore" integer,
	"missingSkills" text,
	"improvementSuggestions" text,
	"interviewQuestions" text,
	"createdAt" varchar
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "userStats" (
	"id" serial PRIMARY KEY NOT NULL,
	"userEmail" varchar NOT NULL,
	"xp" integer DEFAULT 0,
	"streak" integer DEFAULT 0,
	"level" integer DEFAULT 1,
	"lastActiveDate" varchar,
	"badges" text,
	"skills" text,
	"education" text,
	"achievements" text,
	CONSTRAINT "userStats_userEmail_unique" UNIQUE("userEmail")
);
