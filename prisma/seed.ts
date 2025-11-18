import { randomUUID } from 'crypto';

import { BorrowStatus, PrismaClient, UserRole } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.borrow.deleteMany();
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();
  await prisma.branch.deleteMany();

  const branchData = Array.from({ length: 10 }, (_, idx) => ({
    id: randomUUID(),
    name: `Branch ${idx + 1}`,
  }));

  await prisma.branch.createMany({ data: branchData });

  const passwordHash =
    '$2b$10$SYgvuIpaQzAVHejkHhw7l.Jkiy2kPrEV2ZCQPUp43S4tkcm/Stg8.'; // bcrypt hash for "123123"

  const userData = Array.from({ length: 10 }, (_, idx) => {
    const roles: UserRole[] = [
      UserRole.ADMIN,
      UserRole.MANAGER,
      UserRole.STAFF,
      UserRole.READER,
    ];

    return {
      id: randomUUID(),
      username: `user${idx + 1}`,
      email: `user${idx + 1}@example.com`,
      password: passwordHash,
      role: roles[idx % roles.length],
      branchId: branchData[idx % branchData.length].id,
    };
  });

  await prisma.user.createMany({ data: userData });

  const genres = [
    'Fiction',
    'Non-fiction',
    'Science',
    'History',
    'Fantasy',
    'Mystery',
  ];

  const bookData = Array.from({ length: 10 }, (_, idx) => ({
    id: randomUUID(),
    title: `Sample Book ${idx + 1}`,
    author: `Author ${idx + 1}`,
    genre: genres[idx % genres.length],
    description: `Mô tả ngắn gọn cho cuốn sách số ${idx + 1}.`,
    branchId: branchData[idx % branchData.length].id,
  }));

  await prisma.book.createMany({ data: bookData });

  const borrowData = Array.from({ length: 10 }, (_, idx) => {
    const borrowDate = new Date(Date.now() - (idx + 1) * 86400000);
    const shouldReturn = idx % 2 === 0;

    return {
      id: randomUUID(),
      userId: userData[idx % userData.length].id,
      bookId: bookData[idx % bookData.length].id,
      branchId: branchData[idx % branchData.length].id,
      borrowDate,
      returnDate: shouldReturn
        ? new Date(borrowDate.getTime() + 3 * 86400000)
        : null,
      status: shouldReturn ? BorrowStatus.RETURNED : BorrowStatus.BORROWED,
    };
  });

  await prisma.borrow.createMany({ data: borrowData });

  console.log('Seed hoàn tất: đã chèn 10 bản ghi cho mỗi bảng.');
}

main()
  .catch((error) => {
    console.error('Seed thất bại:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

