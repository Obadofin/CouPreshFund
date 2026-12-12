const id = { type: 'string', format: 'uuid', example: '11111111-2222-4333-8444-555555555555' };
const email = { type: 'string', format: 'email', example: 'student@example.com' };
const dateTime = { type: 'string', format: 'date-time', example: '2026-12-08T09:00:00.000Z' };
const messageResponse = { message: 'Operation completed' };
const ref = (name) => ({ $ref: `#/components/schemas/${name}` });

const schemas = {
  Error: {
    type: 'object',
    properties: { message: { type: 'string', example: 'Invalid request' } },
    required: ['message'],
  },
  EmailPassword: {
    type: 'object',
    required: ['email', 'password'],
    properties: {
      email,
      password: { type: 'string', example: 'Example123!' },
    },
  },
  StudentRegistration: {
    type: 'object',
    required: ['fullName', 'email', 'password'],
    properties: {
      fullName: { type: 'string', minLength: 2, maxLength: 100, example: 'Alex Student' },
      email,
      phone: { type: 'string', example: '+2348012345678' },
      password: { type: 'string', minLength: 8, pattern: '(?=.*[A-Za-z])(?=.*\\d)', example: 'Example123!' },
    },
  },
  EmailCode: {
    type: 'object',
    required: ['email', 'code'],
    properties: {
      email,
      code: { type: 'string', pattern: '^\\d{6}$', example: '123456' },
    },
  },
  EmailOnly: {
    type: 'object',
    required: ['email'],
    properties: { email },
  },
  PasswordReset: {
    type: 'object',
    required: ['email', 'code', 'newPassword'],
    properties: {
      email,
      code: { type: 'string', pattern: '^\\d{6}$', example: '123456' },
      newPassword: { type: 'string', minLength: 8, pattern: '(?=.*[A-Za-z])(?=.*\\d)', example: 'NewExample123!' },
    },
  },
  StudentLogin: {
    type: 'object',
    required: ['password'],
    properties: {
      email,
      phone: { type: 'string', example: '+2348012345678' },
      password: { type: 'string', example: 'Example123!' },
    },
    description: 'Provide either email or phone together with password.',
  },
  Onboarding: {
    type: 'object',
    required: ['institution', 'course', 'level', 'graduationYear', 'goalAmount', 'purpose', 'contribution', 'cadence'],
    properties: {
      institution: { type: 'string', example: 'University of Lagos' },
      course: { type: 'string', example: 'Computer Science' },
      level: { type: 'string', enum: ['100 level', '200 level', '300 level', '400 level', '500 level', '600 level'], example: '300 level' },
      graduationYear: { type: 'integer', example: 2028 },
      goalAmount: { type: 'integer', minimum: 1000, example: 250000 },
      purpose: { type: 'string', enum: ['Starting a business', 'Further studies', 'Moving after graduation', 'Building an emergency fund', 'Other'], example: 'Further studies' },
      contribution: { type: 'integer', minimum: 100, example: 5000 },
      cadence: { type: 'string', enum: ['weekly', 'monthly', 'yearly'], example: 'monthly' },
    },
  },
  AmountNote: {
    type: 'object',
    required: ['amount'],
    properties: {
      amount: { type: 'integer', minimum: 100, example: 2500 },
      note: { type: 'string', maxLength: 250, example: 'Monthly savings' },
    },
  },
  Budget: {
    type: 'object',
    required: ['amount'],
    properties: { amount: { type: 'integer', minimum: 1, example: 15000 } },
  },
  Expense: {
    type: 'object',
    required: ['amount', 'category'],
    properties: {
      amount: { type: 'integer', minimum: 1, example: 1200 },
      category: { type: 'string', enum: ['essentials', 'learning', 'transport', 'other'], example: 'learning' },
      occurredOn: { type: 'string', format: 'date', example: '2026-12-08' },
      note: { type: 'string', maxLength: 250, example: 'Course materials' },
    },
  },
  LessonProgress: {
    type: 'object',
    required: ['progressPercent'],
    properties: { progressPercent: { type: 'integer', minimum: 0, maximum: 100, example: 60 } },
  },
  ChallengeProgress: {
    type: 'object',
    required: ['completedSteps'],
    properties: {
      completedSteps: {
        type: 'array',
        items: { type: 'string' },
        example: ['Identify a problem', 'Interview potential customers'],
      },
    },
  },
  GuardianRegistration: {
    type: 'object',
    required: ['fullName', 'email', 'password', 'inviteCode'],
    properties: {
      fullName: { type: 'string', minLength: 2, maxLength: 100, example: 'Jordan Guardian' },
      email: { type: 'string', format: 'email', example: 'guardian@example.com' },
      password: { type: 'string', minLength: 8, pattern: '(?=.*[A-Za-z])(?=.*\\d)', example: 'Example123!' },
      inviteCode: { type: 'string', pattern: '^\\d{6}$', example: '034512' },
    },
  },
  InviteCode: {
    type: 'object',
    required: ['inviteCode'],
    properties: { inviteCode: { type: 'string', pattern: '^\\d{6}$', example: '034512' } },
  },
  AdminStatus: {
    type: 'object',
    required: ['status'],
    properties: { status: { type: 'string', enum: ['active', 'suspended'], example: 'active' } },
  },
  LearningContent: {
    type: 'object',
    required: ['id', 'title', 'category', 'durationMinutes', 'summary', 'content'],
    properties: {
      id: { type: 'string', pattern: '^[a-z0-9][a-z0-9-]{1,99}$', example: 'saving-basics' },
      title: { type: 'string', example: 'Saving Basics' },
      category: { type: 'string', example: 'Saving' },
      durationMinutes: { type: 'integer', minimum: 1, maximum: 240, example: 10 },
      icon: { type: 'string', example: 'book' },
      summary: { type: 'string', example: 'Learn how to build a simple savings habit.' },
      content: { type: 'array', minItems: 1, items: { type: 'string' }, example: ['Set a realistic goal.', 'Save consistently.'] },
      isPublished: { type: 'boolean', example: true },
    },
  },
  LearningContentUpdate: {
    type: 'object',
    required: ['title', 'category', 'durationMinutes', 'summary', 'content'],
    properties: {
      title: { type: 'string', example: 'Saving Basics' },
      category: { type: 'string', example: 'Saving' },
      durationMinutes: { type: 'integer', minimum: 1, maximum: 240, example: 10 },
      icon: { type: 'string', example: 'book' },
      summary: { type: 'string', example: 'Learn how to build a simple savings habit.' },
      content: { type: 'array', minItems: 1, items: { type: 'string' }, example: ['Set a realistic goal.', 'Save consistently.'] },
      isPublished: { type: 'boolean', example: true },
    },
  },
  Milestone: {
    type: 'object',
    required: ['title', 'description', 'metric', 'targetValue'],
    properties: {
      title: { type: 'string', example: 'Growing community' },
      description: { type: 'string', example: 'Reach 500 active students.' },
      metric: { type: 'string', enum: ['active_students', 'total_savings', 'lessons_completed'], example: 'active_students' },
      targetValue: { type: 'number', minimum: 0, exclusiveMinimum: true, example: 500 },
      isActive: { type: 'boolean', default: true, example: true },
    },
  },
  MilestoneUpdate: {
    type: 'object',
    required: ['title', 'description', 'metric', 'targetValue', 'isActive'],
    properties: {
      title: { type: 'string', example: 'Growing community' },
      description: { type: 'string', example: 'Reach 500 active students.' },
      metric: { type: 'string', enum: ['active_students', 'total_savings', 'lessons_completed'], example: 'active_students' },
      targetValue: { type: 'number', minimum: 0, exclusiveMinimum: true, example: 500 },
      isActive: { type: 'boolean', example: true },
    },
  },
  CampaignEnabled: {
    type: 'object',
    required: ['isEnabled'],
    properties: { isEnabled: { type: 'boolean', example: false } },
  },
  Suppression: {
    type: 'object',
    required: ['studentId'],
    properties: {
      studentId: { ...id },
      reason: { type: 'string', maxLength: 250, example: 'Requested no reminders' },
    },
  },
  GuardianReward: {
    type: 'object',
    required: ['points', 'reason'],
    properties: {
      points: { type: 'integer', minimum: 1, example: 25 },
      reason: { type: 'string', maxLength: 250, example: 'Consistent support' },
    },
  },
  TestEmail: {
    type: 'object',
    required: ['to'],
    properties: { to: { type: 'string', format: 'email', example: 'qa@example.com' } },
  },
};

const bodies = {
  studentRegistration: 'StudentRegistration',
  emailCode: 'EmailCode',
  emailOnly: 'EmailOnly',
  passwordReset: 'PasswordReset',
  studentLogin: 'StudentLogin',
  emailPassword: 'EmailPassword',
  onboarding: 'Onboarding',
  amountNote: 'AmountNote',
  budget: 'Budget',
  expense: 'Expense',
  lessonProgress: 'LessonProgress',
  challengeProgress: 'ChallengeProgress',
  guardianRegistration: 'GuardianRegistration',
  inviteCode: 'InviteCode',
  adminStatus: 'AdminStatus',
  learningContent: 'LearningContent',
  learningContentUpdate: 'LearningContentUpdate',
  milestone: 'Milestone',
  milestoneUpdate: 'MilestoneUpdate',
  campaignEnabled: 'CampaignEnabled',
  suppression: 'Suppression',
  guardianReward: 'GuardianReward',
  testEmail: 'TestEmail',
};

const json = (example) => ({
  'application/json': {
    schema: ref('GenericResponse'),
    example,
  },
});

const response = (status, example, description = 'Successful response') => ({
  [status]: { description, content: json(example) },
});

const op = (tag, summary, {
  body,
  requestExample,
  example = messageResponse,
  status = 200,
  description,
  query = [],
  security,
  html = false,
  htmlDescription = 'HTML response',
  headers = [],
} = {}) => {
  const operation = {
    tags: [tag],
    summary,
    ...(description ? { description } : {}),
    parameters: [
      ...query,
      ...headers,
    ],
    responses: response(status, example),
  };
  if (body) {
    operation.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: ref(bodies[body]),
          example: requestExample,
        },
      },
    };
  }
  if (html) {
    operation.responses = {
      200: {
        description: htmlDescription,
        content: { 'text/html': { schema: { type: 'string' }, example: '<h1>Authorization status</h1>' } },
      },
      400: { description: 'OAuth state, user authorization, or code validation failed.' },
    };
  }
  if (security) operation.security = [{ bearerAuth: [] }];
  return operation;
};

const query = (name, description, schema, example) => ({
  name,
  in: 'query',
  required: false,
  description,
  schema,
  ...(example === undefined ? {} : { example }),
});

const setupSecretHeader = {
  name: 'x-oauth-setup-secret',
  in: 'header',
  required: true,
  description: 'Temporary setup secret; remove OAUTH_SETUP_SECRET after OAuth setup.',
  schema: { type: 'string' },
};

const paths = {
  '/api/v1/health': {
    get: op('Health', 'Check API liveness', { example: { status: 'ok', message: 'CouPreshFund API is running' } }),
  },
  '/api/v1/health/ready': {
    get: op('Health', 'Check database readiness', { example: { status: 'ok', database: 'connected' } }),
  },
  '/api/v1/auth/register': {
    post: op('Student authentication', 'Register a student', {
      body: 'studentRegistration',
      requestExample: { fullName: 'Alex Student', email: 'student@example.com', phone: '+2348012345678', password: 'Example123!' },
      status: 201,
      example: { message: 'Registration started. Check your email for a verification code.', verificationRequired: true, emailSent: true, student: { id: id.example, fullName: 'Alex Student', email: 'student@example.com', phone: '+2348012345678' } },
      description: 'A real inbox is required to receive the verification code. Codes expire after 10 minutes.',
    }),
  },
  '/api/v1/auth/verify-email': {
    post: op('Student authentication', 'Verify student email', {
      body: 'emailCode', requestExample: { email: 'student@example.com', code: '123456' },
      example: { message: 'Email verified successfully', token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example', student: { id: id.example, fullName: 'Alex Student', email: 'student@example.com', phone: '+2348012345678' } },
    }),
  },
  '/api/v1/auth/resend-verification': {
    post: op('Student authentication', 'Resend student verification code', {
      body: 'emailOnly', requestExample: { email: 'student@example.com' },
      example: { message: 'If this address has a pending account, a verification code will be sent.' },
    }),
  },
  '/api/v1/auth/forgot-password': {
    post: op('Student authentication', 'Request a password reset code', {
      body: 'emailOnly', requestExample: { email: 'student@example.com' },
      example: { message: 'If an account exists for this email, a password reset code will be sent.' },
    }),
  },
  '/api/v1/auth/reset-password': {
    post: op('Student authentication', 'Reset student password', {
      body: 'passwordReset',
      requestExample: { email: 'student@example.com', code: '123456', newPassword: 'NewExample123!' },
      example: { message: 'Password reset successfully. You can now sign in.' },
    }),
  },
  '/api/v1/auth/login': {
    post: op('Student authentication', 'Sign in a student', {
      body: 'studentLogin', requestExample: { email: 'student@example.com', password: 'Example123!' },
      example: { message: 'Login successful', token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example', student: { id: id.example, fullName: 'Alex Student', email: 'student@example.com', phone: '+2348012345678' } },
    }),
  },
  '/api/v1/auth/me': {
    get: op('Student authentication', 'Get current student', {
      security: true,
      example: { student: { id: id.example, fullName: 'Alex Student', email: 'student@example.com', phone: '+2348012345678', onboarding: null } },
    }),
  },
  '/api/v1/students/me/onboarding': {
    get: op('Student profile', 'Get onboarding profile', { security: true, example: { onboarding: null } }),
    put: op('Student profile', 'Save onboarding profile', {
      security: true, body: 'onboarding',
      requestExample: { institution: 'University of Lagos', course: 'Computer Science', level: '300 level', graduationYear: 2028, goalAmount: 250000, purpose: 'Further studies', contribution: 5000, cadence: 'monthly' },
      example: { message: 'Onboarding profile saved', onboarding: { institution: 'University of Lagos', course: 'Computer Science', level: '300 level', graduationYear: 2028, goalAmount: 250000, purpose: 'Further studies', contribution: 5000, cadence: 'monthly' } },
    }),
  },
  '/api/v1/students/me/goal': {
    put: op('Student profile', 'Update graduation goal', {
      security: true, body: 'onboarding',
      requestExample: { institution: 'University of Lagos', course: 'Computer Science', level: '300 level', graduationYear: 2028, goalAmount: 250000, purpose: 'Further studies', contribution: 5000, cadence: 'monthly' },
      example: { message: 'Graduation goal saved', onboarding: { institution: 'University of Lagos', course: 'Computer Science', level: '300 level', graduationYear: 2028, goalAmount: 250000, purpose: 'Further studies', contribution: 5000, cadence: 'monthly' } },
    }),
  },
  '/api/v1/students/me/dashboard': {
    get: op('Student profile', 'Get student dashboard', {
      security: true,
      example: { student: { id: id.example, fullName: 'Alex Student', email: 'student@example.com', phone: '+2348012345678' }, onboarding: null, savings: { totalSaved: 2500, goalAmount: null, remainingAmount: null, progressPercent: null, monthlyPlanAmount: null, recentContributions: [] } },
    }),
  },
  '/api/v1/students/me/contributions': {
    get: op('Student savings', 'List contributions', {
      security: true, query: [query('limit', 'Number of records (1-50, default 20).', { type: 'integer', minimum: 1, maximum: 50 }, 20)],
      example: { contributions: [{ id: id.example, amount: 2500, note: 'Monthly savings', source: 'self_reported', contributor: null, createdAt: dateTime.example }], pagination: { total: 1, limit: 20 } },
    }),
    post: op('Student savings', 'Record a self-reported contribution', {
      security: true, body: 'amountNote', requestExample: { amount: 2500, note: 'Monthly savings' }, status: 201,
      example: { message: 'Self-reported contribution recorded', contribution: { id: id.example, amount: 2500, note: 'Monthly savings', source: 'self_reported', contributor: null, createdAt: dateTime.example } },
      description: 'A record only; this endpoint does not process or verify money transfers.',
    }),
  },
  '/api/v1/students/me/budgets': {
    get: op('Student expenses and budgets', 'List budgets', { security: true, example: { budgets: [{ period: 'monthly', amount: 15000, updatedAt: dateTime.example }] } }),
  },
  '/api/v1/students/me/budgets/{period}': {
    put: op('Student expenses and budgets', 'Save a budget', {
      security: true, body: 'budget', requestExample: { amount: 15000 },
      example: { message: 'Budget saved', budget: { period: 'monthly', amount: 15000, updatedAt: dateTime.example } },
      description: 'The period path parameter must be weekly, monthly, or yearly.',
    }),
  },
  '/api/v1/students/me/expenses': {
    get: op('Student expenses and budgets', 'List expenses and period totals', {
      security: true,
      query: [query('period', 'Calendar period to summarize.', { type: 'string', enum: ['weekly', 'monthly', 'yearly'], default: 'monthly' }, 'monthly')],
      example: { period: 'monthly', range: { start: '2026-12-01', end: '2026-12-08' }, totalSpent: 1200, totalsByCategory: { essentials: 0, learning: 1200, transport: 0, other: 0 }, expenses: [{ id: id.example, amount: 1200, category: 'learning', occurredOn: '2026-12-08', note: 'Course materials' }] },
    }),
    post: op('Student expenses and budgets', 'Record an expense', {
      security: true, body: 'expense',
      requestExample: { amount: 1200, category: 'learning', occurredOn: '2026-12-08', note: 'Course materials' },
      status: 201, example: { message: 'Expense recorded', expense: { id: id.example, amount: 1200, category: 'learning', occurredOn: '2026-12-08', note: 'Course materials' } },
    }),
  },
  '/api/v1/learning/lessons': {
    get: op('Learning', 'List published lessons', { example: { lessons: [{ id: 'saving-basics', title: 'Saving Basics', category: 'Saving', durationMinutes: 10, summary: 'Build a simple savings habit.', icon: 'book' }] } }),
  },
  '/api/v1/learning/lessons/{lessonId}': {
    get: op('Learning', 'Get lesson details', { example: { lesson: { id: 'saving-basics', title: 'Saving Basics', category: 'Saving', durationMinutes: 10, summary: 'Build a simple savings habit.', content: ['Set a realistic goal.'] } } }),
  },
  '/api/v1/students/me/learning/progress': {
    get: op('Learning', 'List lesson progress', { security: true, example: { progress: [{ lessonId: 'saving-basics', progressPercent: 60, completedAt: null, isCompleted: false }] } }),
  },
  '/api/v1/students/me/learning/progress/{lessonId}': {
    put: op('Learning', 'Save lesson progress', {
      security: true, body: 'lessonProgress', requestExample: { progressPercent: 60 },
      example: { message: 'Lesson progress saved', progress: { lessonId: 'saving-basics', progressPercent: 60, completedAt: null, isCompleted: false } },
    }),
  },
  '/api/v1/skills/challenges': {
    get: op('Skills challenges', 'List challenges', { example: { challenges: [{ id: 'idea-validation', title: 'Validate an idea', steps: ['Identify a problem', 'Interview potential customers'], rewardPoints: 150 }] } }),
  },
  '/api/v1/skills/challenges/{challengeId}': {
    get: op('Skills challenges', 'Get challenge details', { example: { challenge: { id: 'idea-validation', title: 'Validate an idea', steps: ['Identify a problem', 'Interview potential customers'], rewardPoints: 150 } } }),
  },
  '/api/v1/students/me/skills/projects': {
    get: op('Skills challenges', 'List student project progress', { security: true, example: { projects: [], totalCompleted: 0, pointsEarned: 0 } }),
  },
  '/api/v1/students/me/skills/projects/{challengeId}': {
    put: op('Skills challenges', 'Save challenge progress', {
      security: true, body: 'challengeProgress',
      requestExample: { completedSteps: ['Identify a problem'] },
      example: { message: 'Challenge progress saved', progress: { challengeId: 'idea-validation', progressPercent: 50, completedSteps: ['Identify a problem'], completedAt: null, isCompleted: false } },
    }),
  },
  '/api/v1/students/me/points': {
    get: op('Points and rewards', 'Get points balance and tier', { security: true, example: { points: 100, tier: 'Starter', nextTier: 'Builder', pointsToNextTier: 100, progressPercent: 50, tiers: [{ name: 'Starter', minimumPoints: 0, maximumPoints: 199 }, { name: 'Builder', minimumPoints: 200, maximumPoints: 850 }, { name: 'Grower', minimumPoints: 851, maximumPoints: 1500 }, { name: 'Accelerator', minimumPoints: 1501, maximumPoints: null }] } }),
  },
  '/api/v1/students/me/points/transactions': {
    get: op('Points and rewards', 'List point transactions', { security: true, example: { transactions: [{ id: id.example, sourceType: 'lesson', sourceId: 'saving-basics', description: 'Completed Saving Basics', points: 100, createdAt: dateTime.example }] } }),
  },
  '/api/v1/opportunities': {
    get: op('Opportunities', 'List opportunities', {
      query: [query('type', 'Optional opportunity type.', { type: 'string', enum: ['Internships', 'Scholarships', 'Mentorship', 'Grants'] }, 'Scholarships')],
      example: { opportunities: [{ id: 'nigerian-students-scholarship', title: 'Scholarship for Nigerian Students', type: 'Scholarships', location: 'Nigeria', detail: 'Scholarship opportunities for eligible students.', description: 'A sample scholarship listing. Confirm eligibility, dates, and terms with the provider before applying.', icon: 'award' }] },
    }),
  },
  '/api/v1/opportunities/{opportunityId}': {
    get: op('Opportunities', 'Get opportunity details', { example: { opportunity: { id: 'nigerian-students-scholarship', title: 'Scholarship for Nigerian Students', type: 'Scholarships', location: 'Nigeria', detail: 'Scholarship opportunities for eligible students.', description: 'A sample scholarship listing. Confirm eligibility, dates, and terms with the provider before applying.', icon: 'award' } } }),
  },
  '/api/v1/opportunities/me/saved': {
    get: op('Opportunities', 'List saved opportunity IDs', { security: true, example: { opportunityIds: ['scholarship-example'] } }),
  },
  '/api/v1/opportunities/me/saved/{opportunityId}': {
    put: op('Opportunities', 'Save an opportunity', { security: true, example: { message: 'Opportunity saved', opportunityId: 'scholarship-example' } }),
    delete: op('Opportunities', 'Remove a saved opportunity', { security: true, example: { message: 'Opportunity removed from saved list' } }),
  },
  '/api/v1/students/me/guardian-invitations': {
    get: op('Guardian invitations', 'List guardian invitations', {
      security: true, example: { invitations: [{ id: id.example, guardianName: null, expiresAt: dateTime.example, createdAt: dateTime.example, status: 'pending' }] },
    }),
    post: op('Guardian invitations', 'Create a guardian invitation', {
      security: true, status: 201,
      example: { message: 'Invitation code created. Share it only with your chosen guardian.', invitation: { id: id.example, code: '034512', expiresAt: dateTime.example, status: 'pending' } },
      description: 'Returns a one-time invitation code. The code expires after seven days; creating another revokes a prior pending invite.',
    }),
  },
  '/api/v1/students/me/guardian-invitations/{invitationId}': {
    delete: op('Guardian invitations', 'Revoke an active invitation', { security: true, example: { message: 'Invitation revoked' } }),
  },
  '/api/v1/guardian-auth/register': {
    post: op('Guardian authentication', 'Register a guardian', {
      body: 'guardianRegistration',
      requestExample: { fullName: 'Jordan Guardian', email: 'guardian@example.com', password: 'Example123!', inviteCode: '034512' },
      status: 201, example: { email: 'guardian@example.com', emailSent: true, message: 'Check your email for a verification code to finish creating your guardian account.' },
    }),
  },
  '/api/v1/guardian-auth/verify-email': {
    post: op('Guardian authentication', 'Verify guardian email', {
      body: 'emailCode', requestExample: { email: 'guardian@example.com', code: '123456' },
      example: { message: 'Email verified and student account linked', linked: true, token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example', guardian: { id: id.example, fullName: 'Jordan Guardian', email: 'guardian@example.com' } },
    }),
  },
  '/api/v1/guardian-auth/resend-verification': {
    post: op('Guardian authentication', 'Resend guardian verification code', {
      body: 'emailOnly', requestExample: { email: 'guardian@example.com' },
      example: { message: 'If this address has a pending guardian account, a code will be sent.' },
    }),
  },
  '/api/v1/guardian-auth/login': {
    post: op('Guardian authentication', 'Sign in a guardian', {
      body: 'emailPassword', requestExample: { email: 'guardian@example.com', password: 'Example123!' },
      example: { message: 'Guardian sign-in successful', token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example', guardian: { id: id.example, fullName: 'Jordan Guardian', email: 'guardian@example.com' } },
    }),
  },
  '/api/v1/guardian-auth/accept-invitation': {
    post: op('Guardian authentication', 'Link guardian to student', {
      security: true, body: 'inviteCode', requestExample: { inviteCode: '034512' },
      example: { message: 'Student account linked successfully.', linked: true },
    }),
  },
  '/api/v1/guardian/me/students': {
    get: op('Guardian access', 'List linked students', {
      security: true,
      example: { students: [{ student: { id: id.example, fullName: 'Alex Student' }, goal: null, savings: { totalSaved: 2500, remainingAmount: null, progressPercent: null, recentContributions: [] } }] },
    }),
  },
  '/api/v1/guardian/me/students/{studentId}': {
    get: op('Guardian access', 'Get a linked student summary', {
      security: true,
      example: { student: { id: id.example, fullName: 'Alex Student' }, goal: null, savings: { totalSaved: 2500, remainingAmount: null, progressPercent: null, recentContributions: [] } },
    }),
  },
  '/api/v1/guardian/me/students/{studentId}/contributions': {
    post: op('Guardian access', 'Record guardian support', {
      security: true, body: 'amountNote', requestExample: { amount: 2500, note: 'Keep going!' }, status: 201,
      example: { message: 'Support contribution recorded', contribution: { id: id.example, amount: 2500, note: 'Keep going!', createdAt: dateTime.example } },
      description: 'A self-reported record only; this endpoint does not move money.',
    }),
  },
  '/api/v1/guardian/me/rewards': {
    get: op('Guardian access', 'List guardian reward points', {
      security: true,
      example: { points: 25, rewards: [{ id: id.example, points: 25, reason: 'Consistent support', createdAt: dateTime.example }] },
    }),
  },
  '/api/v1/students/me/notifications': {
    get: op('Notifications', 'List student notifications', {
      security: true, example: { unreadCount: 1, notifications: [{ id: id.example, title: 'Savings check-in', message: 'Continue your savings plan.', stageDays: 14, emailStatus: 'sent', readAt: null, createdAt: dateTime.example }] },
    }),
  },
  '/api/v1/students/me/notifications/{notificationId}/read': {
    patch: op('Notifications', 'Mark a notification as read', { security: true, example: { message: 'Notification marked as read' } }),
  },
  '/api/v1/admin-auth/login': {
    post: op('Admin authentication', 'Sign in an administrator', {
      body: 'emailPassword', requestExample: { email: 'admin@example.com', password: 'Example123!' },
      example: { message: 'Admin sign-in successful', token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example', admin: { id: id.example, fullName: 'Platform Admin', email: 'admin@example.com', role: 'admin' } },
      description: 'Admin accounts are provisioned from a trusted backend terminal; no public admin-registration endpoint exists.',
    }),
  },
  '/api/v1/admin-auth/me': {
    get: op('Admin authentication', 'Get current administrator', { security: true, example: { admin: { id: id.example, fullName: 'Platform Admin', email: 'admin@example.com', role: 'admin' } } }),
  },
  '/api/v1/admin/overview': {
    get: op('Administration', 'Get platform analytics', { security: true, example: { overview: { students: 120, guardians: 32, totalSavings: 250000, notifications: 18 } } }),
  },
  '/api/v1/admin/users': {
    get: op('Administration', 'Search and list students', {
      security: true,
      query: [
        query('limit', 'Page size (1-100; default 50).', { type: 'integer', minimum: 1, maximum: 100 }, 50),
        query('offset', 'Number of records to skip (default 0).', { type: 'integer', minimum: 0 }, 0),
        query('status', 'Filter by account status.', { type: 'string', enum: ['active', 'suspended'] }),
        query('search', 'Search student name or email.', { type: 'string' }, 'Alex'),
      ],
      example: { users: [{ id: id.example, fullName: 'Alex Student', email: 'student@example.com', phone: null, accountStatus: 'active', createdAt: dateTime.example }], pagination: { total: 1, limit: 50, offset: 0 } },
    }),
  },
  '/api/v1/admin/users/{studentId}': {
    delete: op('Administration', 'Delete a student account and associated records', {
      security: true, example: { message: 'Student account deleted' },
    }),
  },
  '/api/v1/admin/users/{studentId}/status': {
    patch: op('Administration', 'Change student account status', {
      security: true, body: 'adminStatus', requestExample: { status: 'suspended' },
      example: { user: { id: id.example, fullName: 'Alex Student', email: 'student@example.com', accountStatus: 'suspended' } },
    }),
  },
  '/api/v1/admin/content': {
    get: op('Administration', 'List learning content', { security: true, example: { content: [{ id: 'saving-basics', title: 'Saving Basics', category: 'Saving', durationMinutes: 10, summary: 'Build a simple savings habit.', content: ['Set a realistic goal.'], isPublished: true }] } }),
    post: op('Administration', 'Create learning content', {
      security: true, body: 'learningContent',
      requestExample: { id: 'saving-basics', title: 'Saving Basics', category: 'Saving', durationMinutes: 10, summary: 'Build a simple savings habit.', content: ['Set a realistic goal.'], isPublished: true },
      status: 201, example: { content: { id: 'saving-basics', title: 'Saving Basics', category: 'Saving', durationMinutes: 10, summary: 'Build a simple savings habit.', content: ['Set a realistic goal.'], isPublished: true } },
    }),
  },
  '/api/v1/admin/content/{contentId}': {
    put: op('Administration', 'Update learning content', {
      security: true, body: 'learningContentUpdate',
      requestExample: { title: 'Saving Basics', category: 'Saving', durationMinutes: 10, summary: 'Build a simple savings habit.', content: ['Set a realistic goal.'], isPublished: true },
      example: { content: { id: 'saving-basics', title: 'Saving Basics', category: 'Saving', durationMinutes: 10, summary: 'Build a simple savings habit.', content: ['Set a realistic goal.'], isPublished: true } },
    }),
    delete: op('Administration', 'Delete learning content', { security: true, example: { message: 'Lesson deleted' } }),
  },
  '/api/v1/admin/milestones': {
    get: op('Administration', 'List platform milestones', { security: true, example: { milestones: [{ id: id.example, title: 'Growing community', description: 'Reach 500 active students.', metric: 'active_students', targetValue: 500, isActive: true }] } }),
    post: op('Administration', 'Create a platform milestone', {
      security: true, body: 'milestone',
      requestExample: { title: 'Growing community', description: 'Reach 500 active students.', metric: 'active_students', targetValue: 500, isActive: true },
      status: 201, example: { milestone: { id: id.example, title: 'Growing community', description: 'Reach 500 active students.', metric: 'active_students', targetValue: 500, isActive: true } },
    }),
  },
  '/api/v1/admin/milestones/{milestoneId}': {
    put: op('Administration', 'Update a platform milestone', {
      security: true, body: 'milestoneUpdate',
      requestExample: { title: 'Growing community', description: 'Reach 500 active students.', metric: 'active_students', targetValue: 500, isActive: true },
      example: { milestone: { id: id.example, title: 'Growing community', description: 'Reach 500 active students.', metric: 'active_students', targetValue: 500, isActive: true } },
    }),
    delete: op('Administration', 'Delete a platform milestone', { security: true, example: { message: 'Milestone deleted' } }),
  },
  '/api/v1/admin/campaigns': {
    get: op('Administration', 'List notification campaigns', { security: true, example: { campaigns: [{ id: id.example, key: 'savings-inactivity', name: 'Savings inactivity reminders', isEnabled: true, configuration: { stagesDays: [14, 21, 30], channels: ['email', 'dashboard'] } }] } }),
  },
  '/api/v1/admin/campaigns/{campaignId}': {
    patch: op('Administration', 'Enable or pause a campaign', {
      security: true, body: 'campaignEnabled', requestExample: { isEnabled: false },
      example: { campaign: { id: id.example, key: 'savings-inactivity', name: 'Savings inactivity reminders', isEnabled: false } },
    }),
  },
  '/api/v1/admin/campaigns/{campaignId}/run': {
    post: op('Administration', 'Run a notification campaign now', {
      security: true, example: { result: { scanned: 12, notified: 2, skipped: 10 } },
      description: 'Triggers email and dashboard notifications. Use only in a controlled environment.',
    }),
  },
  '/api/v1/admin/campaigns/{campaignId}/suppressions': {
    get: op('Administration', 'List campaign suppressions', { security: true, example: { suppressions: [{ id: id.example, campaignId: id.example, studentId: id.example, reason: 'Requested no reminders', createdAt: dateTime.example }] } }),
    post: op('Administration', 'Suppress a student from a campaign', {
      security: true, body: 'suppression',
      requestExample: { studentId: id.example, reason: 'Requested no reminders' },
      status: 201, example: { suppression: { id: id.example, campaignId: id.example, studentId: id.example, reason: 'Requested no reminders' } },
    }),
  },
  '/api/v1/admin/campaigns/{campaignId}/suppressions/{studentId}': {
    delete: op('Administration', 'Remove a campaign suppression', { security: true, example: { message: 'Student suppression removed' } }),
  },
  '/api/v1/admin/guardians': {
    get: op('Administration', 'List guardian accounts', { security: true, example: { guardians: [{ id: id.example, fullName: 'Jordan Guardian', email: 'guardian@example.com', createdAt: dateTime.example }] } }),
  },
  '/api/v1/admin/guardians/{guardianId}': {
    delete: op('Administration', 'Delete a guardian account', {
      security: true, example: { message: 'Guardian account deleted' },
    }),
  },
  '/api/v1/admin/guardians/{guardianId}/rewards': {
    post: op('Administration', 'Award guardian reward points', {
      security: true, body: 'guardianReward', requestExample: { points: 25, reason: 'Consistent support' }, status: 201,
      example: { reward: { id: id.example, guardianId: id.example, points: 25, reason: 'Consistent support', createdAt: dateTime.example } },
    }),
  },
  '/api/v1/admin/audit-log': {
    get: op('Administration', 'List recent admin audit records', {
      security: true, example: { entries: [{ id: id.example, adminId: id.example, action: 'student.status_changed', resourceType: 'student', resourceId: id.example, details: { status: 'suspended' }, createdAt: dateTime.example }] },
    }),
  },
  '/auth/google/setup': {
    get: op('Gmail OAuth setup', 'Open temporary Gmail authorization page', {
      html: true,
      htmlDescription: 'HTML Gmail authorization setup page. Returns 404 when setup is disabled or not configured.',
      description: 'Maintenance-only endpoint. Disabled unless OAUTH_SETUP_SECRET and OAuth client settings are configured.',
    }),
  },
  '/auth/google/authorize': {
    post: op('Gmail OAuth setup', 'Start Gmail authorization', {
      headers: [setupSecretHeader],
      example: { authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth?...' },
    }),
  },
  '/auth/google/callback': {
    get: op('Gmail OAuth setup', 'Handle Google OAuth callback', {
      html: true,
      description: 'Called by Google; validates a short-lived HttpOnly state cookie and returns a private HTML status page. On success it displays the refresh token once.',
      query: [
        query('code', 'OAuth authorization code returned by Google.', { type: 'string' }),
        query('state', 'OAuth state returned by Google; must match the state cookie.', { type: 'string' }),
        query('error', 'Optional OAuth denial/error.', { type: 'string' }),
      ],
    }),
  },
  '/auth/google/test-email': {
    post: op('Gmail OAuth setup', 'Send a Gmail connectivity test', {
      headers: [setupSecretHeader],
      body: 'testEmail', requestExample: { to: 'qa@example.com' },
      example: { message: 'Gmail API test email sent' },
      description: 'Maintenance-only endpoint; disabled after removing OAUTH_SETUP_SECRET. Sends an email to the supplied recipient.',
    }),
  },
};

const routeParameters = (path) => [...path.matchAll(/\{([^}]+)\}/g)].map((match) => ({
  name: match[1],
  in: 'path',
  required: true,
  schema: { type: 'string' },
}));

const createOpenApiDocument = () => ({
  openapi: '3.0.3',
  info: {
    title: 'CouPreshFund Backend API',
    version: '1.0.0',
    description: [
      'API documentation generated from the CouPreshFund backend routes.',
      'Student, guardian, and admin bearer tokens are separate and must be used with their matching endpoints.',
        'Admin endpoints are role-restricted: content and milestone management allow content_manager; account, campaign, analytics, and reward operations require admin or super_admin.',
      'Currency amounts are whole Nigerian Naira (NGN). Contributions and expenses are self-reported; no payments are processed.',
      'Email verification and password-reset codes are sent to real inboxes and are never returned by the API.',
      'Errors are JSON; validation failures include a message and field-level errors.',
      'The relative server URL targets the same host serving this Swagger UI.',
    ].join('\n\n'),
  },
  servers: [{ url: '/', description: 'This API host (use /api/v1 for versioned endpoints)' }],
  tags: [
    { name: 'Health' },
    { name: 'Student authentication' },
    { name: 'Student profile' },
    { name: 'Student savings' },
    { name: 'Student expenses and budgets' },
    { name: 'Learning' },
    { name: 'Skills challenges' },
    { name: 'Points and rewards' },
    { name: 'Opportunities' },
    { name: 'Guardian invitations' },
    { name: 'Guardian authentication' },
    { name: 'Guardian access' },
    { name: 'Notifications' },
    { name: 'Admin authentication' },
    { name: 'Administration' },
    { name: 'Gmail OAuth setup' },
  ],
  paths: Object.fromEntries(Object.entries(paths).map(([path, methods]) => [
    path,
    Object.fromEntries(Object.entries(methods).map(([method, operation]) => [
      method,
      {
        ...operation,
        parameters: [...routeParameters(path), ...operation.parameters],
      },
    ])),
  ])),
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Use the token returned by the matching student, guardian, or admin login endpoint.',
      },
    },
    schemas: {
      ...schemas,
      GenericResponse: {
        type: 'object',
        description: 'Response shape varies by endpoint; see the example for the operation.',
        additionalProperties: true,
      },
    },
  },
});

module.exports = { createOpenApiDocument };
