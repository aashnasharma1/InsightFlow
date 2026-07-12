import { PrismaClient, Product, Category, Status } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PRODUCTS = Object.values(Product);
const CATEGORIES = Object.values(Category);
const STATUSES = Object.values(Status);

const SUBJECTS = [
  "Login button not working",
  "Need dark mode",
  "Slow loading on dashboard",
  "Export to CSV missing",
  "Great new update!",
  "Crash on mobile checkout",
  "Add SSO support",
  "Confusing navigation",
  "Billing page error",
  "Love the redesign",
  "Search returns no results",
  "Notification emails delayed",
  "API rate limit too low",
  "Feature request: bulk actions",
  "Typo on settings page",
];

const MESSAGES = [
  "The login button does nothing when clicked on Safari.",
  "Would really appreciate a dark theme for late-night use.",
  "The dashboard takes over 10 seconds to load for me.",
  "Please add a way to export my data as CSV.",
  "Just wanted to say the latest release is fantastic.",
  "App crashes every time I try to complete a purchase on iOS.",
  "Our company requires SSO — any plans to support it?",
  "I can never find the reports section, it's buried.",
  "Getting a 500 error whenever I open the billing page.",
  "The new UI is so much cleaner, great work.",
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function main() {
  // Demo account for trying the app without registering (see README).
  await prisma.user.upsert({
    where: { email: "demo@insightflow.test" },
    update: { emailVerified: new Date() },
    create: {
      name: "Demo User",
      email: "demo@insightflow.test",
      passwordHash: bcrypt.hashSync("demo1234", 10),
      // Pre-verified so the demo account skips the OTP wall.
      emailVerified: new Date(),
    },
  });
  console.log("Demo user ready: demo@insightflow.test / demo1234");

  const now = Date.now();
  const rows = Array.from({ length: 50 }, () => {
    const category = pick(CATEGORIES);
    // Bug reports / support requests often have no rating; others usually do.
    const hasRating =
      category === Category.BUG_REPORT ||
      category === Category.SUPPORT_REQUEST
        ? Math.random() < 0.3
        : Math.random() < 0.85;

    // Spread createdAt across the last 14 days so the daily-trend chart fills.
    const daysAgo = Math.floor(Math.random() * 14);
    const createdAt = new Date(
      now - daysAgo * 24 * 60 * 60 * 1000 - Math.random() * 12 * 60 * 60 * 1000,
    );

    return {
      name: Math.random() < 0.7 ? pick(["Alex Kim", "Sam Doe", "Jordan Lee", "Priya N.", "Chris P."]) : null,
      email: Math.random() < 0.6 ? `user${Math.floor(Math.random() * 999)}@example.com` : null,
      product: pick(PRODUCTS),
      category,
      rating: hasRating ? 1 + Math.floor(Math.random() * 5) : null,
      subject: pick(SUBJECTS),
      message: pick(MESSAGES),
      status: pick(STATUSES),
      createdAt,
    };
  });

  await prisma.feedback.deleteMany();
  await prisma.feedback.createMany({ data: rows });
  console.log(`Seeded ${rows.length} feedback rows.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
