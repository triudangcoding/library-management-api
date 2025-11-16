import { PrismaClient, UserRole, BorrowStatus, Branch, User, Book } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Bắt đầu seed database...\n');

  // 1. Tạo Branches (khoảng 5 branches)
  console.log('📚 Đang tạo branches...');
  const branches: Branch[] = [];
  
  const branchNames = [
    'Chi nhánh Trung tâm',
    'Chi nhánh Hà Nội',
    'Chi nhánh Hồ Chí Minh',
    'Chi nhánh Đà Nẵng',
    'Chi nhánh Cần Thơ',
  ];

  for (const name of branchNames) {
    const existingBranch = await prisma.branch.findFirst({
      where: { name },
    });

    if (existingBranch) {
      console.log(`   ⏭️  Branch "${name}" đã tồn tại`);
      branches.push(existingBranch);
    } else {
      const branch = await prisma.branch.create({
        data: { name },
      });
      console.log(`   ✅ Đã tạo branch: ${name} (${branch.id})`);
      branches.push(branch);
    }
  }

  // 2. Tạo Users (khoảng 10 users)
  console.log('\n👥 Đang tạo users...');
  const users: User[] = [];

  // Đảm bảo có Admin user
  const existingAdmin = await prisma.user.findFirst({
    where: { role: UserRole.ADMIN },
  });

  if (existingAdmin) {
    console.log('   ⏭️  Admin user đã tồn tại');
    users.push(existingAdmin);
  } else {
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.create({
      data: {
        username: 'admin',
        email: 'admin@library.com',
        password: adminPassword,
        role: UserRole.ADMIN,
        branchId: branches[0].id,
      },
    });
    console.log(`   ✅ Đã tạo admin: admin@library.com`);
    users.push(admin);
  }

  // Tạo các user khác
  const userData = [
    {
      username: 'manager1',
      email: 'manager1@library.com',
      password: 'password123',
      role: UserRole.MANAGER,
      branchId: branches[0].id,
    },
    {
      username: 'manager2',
      email: 'manager2@library.com',
      password: 'password123',
      role: UserRole.MANAGER,
      branchId: branches[1].id,
    },
    {
      username: 'staff1',
      email: 'staff1@library.com',
      password: 'password123',
      role: UserRole.STAFF,
      branchId: branches[0].id,
    },
    {
      username: 'staff2',
      email: 'staff2@library.com',
      password: 'password123',
      role: UserRole.STAFF,
      branchId: branches[1].id,
    },
    {
      username: 'reader1',
      email: 'reader1@library.com',
      password: 'password123',
      role: UserRole.READER,
      branchId: branches[0].id,
    },
    {
      username: 'reader2',
      email: 'reader2@library.com',
      password: 'password123',
      role: UserRole.READER,
      branchId: branches[0].id,
    },
    {
      username: 'reader3',
      email: 'reader3@library.com',
      password: 'password123',
      role: UserRole.READER,
      branchId: branches[1].id,
    },
    {
      username: 'reader4',
      email: 'reader4@library.com',
      password: 'password123',
      role: UserRole.READER,
      branchId: branches[1].id,
    },
    {
      username: 'reader5',
      email: 'reader5@library.com',
      password: 'password123',
      role: UserRole.READER,
      branchId: branches[2].id,
    },
  ];

  for (const user of userData) {
    // Kiểm tra cả email và username để tránh duplicate
    const existingUserByEmail = await prisma.user.findUnique({
      where: { email: user.email },
    });

    const existingUserByUsername = await prisma.user.findUnique({
      where: { username: user.username },
    });

    const existingUser = existingUserByEmail || existingUserByUsername;

    if (existingUser) {
      console.log(`   ⏭️  User "${user.email}" hoặc "${user.username}" đã tồn tại`);
      users.push(existingUser);
    } else {
      try {
        const hashedPassword = await bcrypt.hash(user.password, 10);
        const newUser = await prisma.user.create({
          data: {
            ...user,
            password: hashedPassword,
          },
        });
        console.log(`   ✅ Đã tạo user: ${user.email} (${user.role})`);
        users.push(newUser);
      } catch (err: any) {
        // Nếu vẫn có lỗi duplicate, tìm lại user
        const foundUser = await prisma.user.findFirst({
          where: {
            OR: [
              { email: user.email },
              { username: user.username },
            ],
          },
        });
        if (foundUser) {
          console.log(`   ⏭️  User "${user.email}" hoặc "${user.username}" đã tồn tại (catch)`);
          users.push(foundUser);
        } else {
          console.log(`   ❌ Lỗi khi tạo user "${user.email}": ${err?.message || err}`);
        }
      }
    }
  }

  // 3. Tạo Books (khoảng 10 books)
  console.log('\n📖 Đang tạo books...');
  const books: Book[] = [];

  const bookData = [
    {
      title: 'Nhà Giả Kim',
      author: 'Paulo Coelho',
      genre: 'Tiểu thuyết',
      description: 'Câu chuyện về chàng trai chăn cừu đi tìm kho báu',
      branchId: branches[0].id,
    },
    {
      title: 'Đắc Nhân Tâm',
      author: 'Dale Carnegie',
      genre: 'Self-help',
      description: 'Nghệ thuật thu phục lòng người',
      branchId: branches[0].id,
    },
    {
      title: 'Sapiens: Lược Sử Loài Người',
      author: 'Yuval Noah Harari',
      genre: 'Lịch sử',
      description: 'Lịch sử tiến hóa của loài người',
      branchId: branches[1].id,
    },
    {
      title: 'Tôi Tài Giỏi Bạn Cũng Thế',
      author: 'Adam Khoo',
      genre: 'Self-help',
      description: 'Phương pháp học tập hiệu quả',
      branchId: branches[1].id,
    },
    {
      title: 'Harry Potter và Hòn Đá Phù Thủy',
      author: 'J.K. Rowling',
      genre: 'Fantasy',
      description: 'Cuộc phiêu lưu của cậu bé phù thủy',
      branchId: branches[0].id,
    },
    {
      title: 'Đồi Gió Hú',
      author: 'Emily Brontë',
      genre: 'Tiểu thuyết',
      description: 'Câu chuyện tình yêu đầy bi kịch',
      branchId: branches[2].id,
    },
    {
      title: '1984',
      author: 'George Orwell',
      genre: 'Khoa học viễn tưởng',
      description: 'Xã hội tương lai đầy cảnh báo',
      branchId: branches[1].id,
    },
    {
      title: 'Nghệ Thuật Chiến Tranh',
      author: 'Tôn Tử',
      genre: 'Quân sự',
      description: 'Binh pháp cổ đại Trung Quốc',
      branchId: branches[0].id,
    },
    {
      title: 'Cuốn Theo Chiều Gió',
      author: 'Margaret Mitchell',
      genre: 'Tiểu thuyết',
      description: 'Câu chuyện tình yêu trong chiến tranh',
      branchId: branches[2].id,
    },
    {
      title: 'Dế Mèn Phiêu Lưu Ký',
      author: 'Tô Hoài',
      genre: 'Thiếu nhi',
      description: 'Cuộc phiêu lưu của chú dế mèn',
      branchId: branches[0].id,
    },
  ];

  for (const book of bookData) {
    const existingBook = await prisma.book.findFirst({
      where: {
        title: book.title,
        author: book.author,
      },
    });

    if (existingBook) {
      console.log(`   ⏭️  Book "${book.title}" đã tồn tại`);
      books.push(existingBook);
    } else {
      const newBook = await prisma.book.create({
        data: book,
      });
      console.log(`   ✅ Đã tạo book: ${book.title} - ${book.author}`);
      books.push(newBook);
    }
  }

  // 4. Tạo Borrows (khoảng 25-30 borrows)
  console.log('\n📚 Đang tạo borrows...');
  const readerUsers = users.filter((u) => u.role === UserRole.READER);

  if (readerUsers.length === 0 || books.length === 0) {
    console.log('   ⚠️  Không có reader users hoặc books để tạo borrows');
  } else {
    // Tạo khoảng 30 borrows mới
    let createdCount = 0;
    const maxAttempts = 50; // Giới hạn số lần thử để tránh vòng lặp vô hạn

    for (let i = 0; i < 30 && createdCount < 30 && i < maxAttempts; i++) {
      // Chọn user và book ngẫu nhiên
      const user = readerUsers[Math.floor(Math.random() * readerUsers.length)];
      const book = books[Math.floor(Math.random() * books.length)];

      // Branch phải là branch của book
      const branchId = book.branchId;

      // 70% đã trả, 30% đang mượn
      const status =
        Math.random() > 0.3 ? BorrowStatus.RETURNED : BorrowStatus.BORROWED;

      // Tạo ngày mượn trong khoảng 60 ngày qua
      const borrowDate = new Date();
      borrowDate.setDate(
        borrowDate.getDate() - Math.floor(Math.random() * 60),
      );
      borrowDate.setHours(0, 0, 0, 0); // Normalize time

      let returnDate: Date | null = null;
      if (status === BorrowStatus.RETURNED) {
        // Trả sau 3-30 ngày kể từ ngày mượn
        returnDate = new Date(borrowDate);
        returnDate.setDate(
          returnDate.getDate() + Math.floor(Math.random() * 27) + 3,
        );
        returnDate.setHours(23, 59, 59, 999);
      }

      // Kiểm tra duplicate - cùng user, cùng book đang mượn (chưa trả)
      const existingActiveBorrow = await prisma.borrow.findFirst({
        where: {
          userId: user.id,
          bookId: book.id,
          status: BorrowStatus.BORROWED,
        },
      });

      // Chỉ tạo borrow mới nếu:
      // 1. Đây là borrow đã trả (RETURNED) - user có thể mượn lại
      // 2. Hoặc user chưa mượn quyển sách này (chưa có borrow active)
      if (status === BorrowStatus.RETURNED || !existingActiveBorrow) {
        try {
          await prisma.borrow.create({
            data: {
              userId: user.id,
              bookId: book.id,
              branchId: branchId,
              borrowDate,
              returnDate,
              status,
            },
          });
          createdCount++;
        } catch (err: any) {
          // Bỏ qua lỗi và tiếp tục
          console.log(`   ⚠️  Lỗi khi tạo borrow ${i + 1}: ${err?.message || err}`);
        }
      }
    }

    console.log(`   ✅ Đã tạo ${createdCount} borrows mới`);
  }

  // Tổng kết
  const totalBranches = await prisma.branch.count();
  const totalUsers = await prisma.user.count();
  const totalBooks = await prisma.book.count();
  const totalBorrows = await prisma.borrow.count();

  console.log('\n📊 Tổng kết seed:');
  console.log(`   📚 Branches: ${totalBranches}`);
  console.log(`   👥 Users: ${totalUsers}`);
  console.log(`   📖 Books: ${totalBooks}`);
  console.log(`   📚 Borrows: ${totalBorrows}`);
  console.log('\n✅ Hoàn thành seed database!');
}

main()
  .catch((e) => {
    console.error('❌ Lỗi khi seed database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

