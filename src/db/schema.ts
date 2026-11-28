import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  photoUrl: text('photo_url'),
  activeLang: text('active_lang').notNull().default('js'),
  activeMode: text('active_mode').notNull().default('learn'),
  targetRole: text('target_role').notNull().default('fullstack'),
  experienceLevel: text('experience_level').notNull().default('fresher'),
  theme: text('theme').notNull().default(''),
  currentLessonsJson: text('current_lessons_json')
    .notNull()
    .default('{"c":0,"cpp":0,"java":0,"py":0,"js":0}'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const lessonProgress = pgTable(
  'lesson_progress',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    lessonKey: text('lesson_key').notNull(),
    lang: text('lang').notNull(),
    code: text('code').notNull().default(''),
    completed: boolean('completed').notNull().default(false),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('lesson_progress_user_key_idx').on(table.userId, table.lessonKey),
  ]
);

export const studyChecklistItems = pgTable(
  'study_checklist_items',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    itemType: text('item_type').notNull(),
    itemKey: text('item_key').notNull(),
    checked: boolean('checked').notNull().default(true),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('study_checklist_user_item_idx').on(
      table.userId,
      table.itemType,
      table.itemKey
    ),
  ]
);

export const usersRelations = relations(users, ({ many }) => ({
  lessonProgress: many(lessonProgress),
  studyChecklistItems: many(studyChecklistItems),
}));

export const lessonProgressRelations = relations(lessonProgress, ({ one }) => ({
  user: one(users, {
    fields: [lessonProgress.userId],
    references: [users.id],
  }),
}));

export const studyChecklistItemsRelations = relations(
  studyChecklistItems,
  ({ one }) => ({
    user: one(users, {
      fields: [studyChecklistItems.userId],
      references: [users.id],
    }),
  })
);
