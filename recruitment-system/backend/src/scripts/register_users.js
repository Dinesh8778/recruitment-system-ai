const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const hrEmail = 'dineshkumarselvaraj31@gmail.com';
  const candEmail1 = 'dineshkumarvsbec@gmail.com';
  const candEmail2 = 'harishvenkatachalam21@gmail.com';

  const passwordHash = await bcrypt.hash('password123', 12);

  // 1. HR User
  console.log(`Checking HR User: ${hrEmail}`);
  const existingHR = await prisma.hR.findUnique({
    where: { email: hrEmail }
  });
  if (!existingHR) {
    const hr = await prisma.hR.create({
      data: {
        name: 'Dinesh Kumar HR',
        email: hrEmail,
        password: passwordHash,
        role: 'HR'
      }
    });
    console.log(`Created HR User:`, hr);
  } else {
    console.log(`HR User already exists:`, existingHR);
  }

  // 2. Candidate 1
  console.log(`Checking Candidate: ${candEmail1}`);
  const existingCand1 = await prisma.candidate.findUnique({
    where: { email: candEmail1 }
  });
  if (!existingCand1) {
    const cand = await prisma.candidate.create({
      data: {
        name: 'Dinesh Kumar Candidate',
        email: candEmail1,
        password: passwordHash,
        skills: ['React', 'Node.js', 'JavaScript']
      }
    });
    console.log(`Created Candidate 1:`, cand);
  } else {
    console.log(`Candidate 1 already exists:`, existingCand1);
  }

  // 3. Candidate 2
  console.log(`Checking Candidate: ${candEmail2}`);
  const existingCand2 = await prisma.candidate.findUnique({
    where: { email: candEmail2 }
  });
  if (!existingCand2) {
    const cand = await prisma.candidate.create({
      data: {
        name: 'Harish Candidate',
        email: candEmail2,
        password: passwordHash,
        skills: ['Python', 'SQL', 'Docker']
      }
    });
    console.log(`Created Candidate 2:`, cand);
  } else {
    console.log(`Candidate 2 already exists:`, existingCand2);
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
