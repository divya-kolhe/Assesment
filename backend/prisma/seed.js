import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create employees
  for (let i = 1; i <= 20; i++) {
    await prisma.employee.create({
      data: {
        name: `Employee ${i}`,
        age: 20 + (i % 10),
        class: `Class ${((i % 5) + 1)}`,
        subjects: ["Math", "Science", "English"].slice(0, (i % 3) + 1),
        attendance: Math.floor(Math.random() * 100),
      }
    });
  }

  // Create Admin User
  await prisma.user.create({
    data: {
      username: "admin",
      password: await bcrypt.hash("adminpass", 10),
      role: "ADMIN",
    }
  });

  // Create Employee user mapped to employee 1
  await prisma.user.create({
    data: {
      username: "employee",
      password: await bcrypt.hash("emppass", 10),
      role: "EMPLOYEE",
      employee: {
        connect: { id: 1 }
      }
    }
  });

  console.log("Database has been seeded 🚀");
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
