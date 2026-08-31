import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding...");

  // 1. Clean existing records (in proper reverse dependency order)
  await prisma.review.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.book.deleteMany();
  await prisma.category.deleteMany();
  await prisma.author.deleteMany();
  await prisma.user.deleteMany();

  console.log("🧹 Cleared old data");

  // 2. Create Users
  const adminPasswordHash = await bcrypt.hash("Admin@123", 10);
  const customerPasswordHash = await bcrypt.hash("Customer@123", 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@bookstore.com",
      passwordHash: adminPasswordHash,
      name: "Store Administrator",
      role: "ADMIN",
      phone: "+1 (555) 019-2834",
      address: "100 Tech Blvd, Silicon Valley, CA",
    },
  });

  const customer = await prisma.user.create({
    data: {
      email: "customer@bookstore.com",
      passwordHash: customerPasswordHash,
      name: "Jane Doe",
      role: "CUSTOMER",
      phone: "+1 (555) 837-1920",
      address: "742 Evergreen Terrace, Springfield, OR",
    },
  });

  console.log("👤 Created users: Admin (admin@bookstore.com) & Customer (customer@bookstore.com)");

  // 3. Create Categories
  const categoriesData = [
    {
      name: "Software Engineering",
      slug: "software-engineering",
      description: "Clean code, architecture, system design, and software best practices.",
    },
    {
      name: "Science Fiction",
      slug: "sci-fi",
      description: "Futuristic technology, space exploration, and speculative worlds.",
    },
    {
      name: "Classic Literature",
      slug: "classics",
      description: "Timeless masterpieces and foundational literary works.",
    },
    {
      name: "Self-Help & Productivity",
      slug: "self-help",
      description: "Habits, personal growth, focus, and peak performance strategies.",
    },
    {
      name: "Fantasy",
      slug: "fantasy",
      description: "Epic tales, magical realms, and heroic journeys.",
    },
    {
      name: "Business & Management",
      slug: "business",
      description: "Leadership, entrepreneurship, finance, and organizational scaling.",
    },
  ];

  const categoriesMap: Record<string, string> = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.create({ data: cat });
    categoriesMap[cat.slug] = created.id;
  }
  console.log(`📚 Created ${categoriesData.length} categories`);

  // 4. Create Authors
  const authorsData = [
    {
      name: "Robert C. Martin",
      bio: "Software craftsman, author of Clean Code, and agile software development pioneer.",
      photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80",
      nationality: "American",
    },
    {
      name: "Martin Fowler",
      bio: "Chief Scientist at Thoughtworks, author on Refactoring, Enterprise Integration, and Microservices.",
      photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
      nationality: "British",
    },
    {
      name: "Frank Herbert",
      bio: "Renowned science fiction author best known for the masterpiece Dune saga.",
      photoUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80",
      nationality: "American",
    },
    {
      name: "George Orwell",
      bio: "English novelist, essayist, journalist and critic, famous for 1984 and Animal Farm.",
      photoUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80",
      nationality: "British",
    },
    {
      name: "James Clear",
      bio: "Author and speaker focused on habits, decision making, and continuous improvement.",
      photoUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&q=80",
      nationality: "American",
    },
    {
      name: "Harper Lee",
      bio: "American novelist widely known for her Pulitzer Prize-winning novel To Kill a Mockingbird.",
      photoUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80",
      nationality: "American",
    },
    {
      name: "J.R.R. Tolkien",
      bio: "English writer, philologist, and academic, creator of Middle-earth and The Lord of the Rings.",
      photoUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80",
      nationality: "British",
    },
  ];

  const authorsMap: Record<string, string> = {};
  for (const auth of authorsData) {
    const created = await prisma.author.create({ data: auth });
    authorsMap[auth.name] = created.id;
  }
  console.log(`✍️ Created ${authorsData.length} authors`);

  // 5. Create Books
  const booksData = [
    {
      title: "Clean Code: A Handbook of Agile Software Craftsmanship",
      isbn: "978-0132350884",
      description: "Even bad code can function. But if code isn't clean, it can bring a development organization to its knees. Every year, countless hours and significant resources are lost because of poorly written code. But it doesn't have to be that way.",
      price: 39.99,
      originalPrice: 49.99,
      stock: 45,
      coverImage: "https://images.unsplash.com/photo-1532012164546-f432f2e37273?w=800&q=80",
      pages: 464,
      publishedYear: 2008,
      publisher: "Prentice Hall",
      language: "English",
      featured: true,
      averageRating: 4.8,
      reviewsCount: 24,
      authorId: authorsMap["Robert C. Martin"],
      categoryId: categoriesMap["software-engineering"],
    },
    {
      title: "Refactoring: Improving the Design of Existing Code",
      isbn: "978-0134757599",
      description: "Refactoring is a controlled technique for improving the design of an existing code base. Its essence is applying a series of small behavior-preserving transformations.",
      price: 44.50,
      originalPrice: 55.00,
      stock: 30,
      coverImage: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80",
      pages: 448,
      publishedYear: 2018,
      publisher: "Addison-Wesley Professional",
      language: "English",
      featured: true,
      averageRating: 4.9,
      reviewsCount: 18,
      authorId: authorsMap["Martin Fowler"],
      categoryId: categoriesMap["software-engineering"],
    },
    {
      title: "Dune",
      isbn: "978-0441172719",
      description: "Set on the desert planet Arrakis, Dune is the story of the boy Paul Atreides, heir to a noble family tasked with ruling an inhospitable world where the only thing of value is the 'spice' melange.",
      price: 19.99,
      originalPrice: 24.99,
      stock: 80,
      coverImage: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80",
      pages: 896,
      publishedYear: 1965,
      publisher: "Chilton Books",
      language: "English",
      featured: true,
      averageRating: 4.9,
      reviewsCount: 110,
      authorId: authorsMap["Frank Herbert"],
      categoryId: categoriesMap["sci-fi"],
    },
    {
      title: "1984",
      isbn: "978-0451524935",
      description: "Winston Smith toes the Party line, rewriting history to satisfy the Ministry of Truth. With each lie he writes, Winston grows to hate the Party that seeks power for its own sake and persecutes individual thought.",
      price: 14.99,
      originalPrice: 18.00,
      stock: 65,
      coverImage: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=800&q=80",
      pages: 328,
      publishedYear: 1949,
      publisher: "Secker & Warburg",
      language: "English",
      featured: false,
      averageRating: 4.7,
      reviewsCount: 85,
      authorId: authorsMap["George Orwell"],
      categoryId: categoriesMap["classics"],
    },
    {
      title: "Atomic Habits: An Easy & Proven Way to Build Good Habits & Break Bad Ones",
      isbn: "978-0735211292",
      description: "No matter your goals, Atomic Habits offers a proven framework for improving--every day. James Clear reveals practical strategies that teach you exactly how to form good habits, break bad ones, and master tiny behaviors that lead to remarkable results.",
      price: 21.99,
      originalPrice: 27.00,
      stock: 120,
      coverImage: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=800&q=80",
      pages: 320,
      publishedYear: 2018,
      publisher: "Avery",
      language: "English",
      featured: true,
      averageRating: 4.95,
      reviewsCount: 320,
      authorId: authorsMap["James Clear"],
      categoryId: categoriesMap["self-help"],
    },
    {
      title: "To Kill a Mockingbird",
      isbn: "978-0061120084",
      description: "The unforgettable novel of a childhood in a sleepy Southern town and the crisis of conscience that rocked it. Compassionate, dramatic, and deeply moving, Harper Lee's Pulitzer Prize winner explores human nature with warmth and humor.",
      price: 15.50,
      originalPrice: 19.99,
      stock: 40,
      coverImage: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=800&q=80",
      pages: 336,
      publishedYear: 1960,
      publisher: "J. B. Lippincott & Co.",
      language: "English",
      featured: false,
      averageRating: 4.85,
      reviewsCount: 150,
      authorId: authorsMap["Harper Lee"],
      categoryId: categoriesMap["classics"],
    },
    {
      title: "The Fellowship of the Ring (The Lord of the Rings, Part 1)",
      isbn: "978-0547928210",
      description: "The first part of J.R.R. Tolkien's epic adventure The Lord of the Rings. Sauron, the Dark Lord, has gathered to him all the Rings of Power - the means by which he intends to rule Middle-earth.",
      price: 22.99,
      originalPrice: 29.99,
      stock: 55,
      coverImage: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&q=80",
      pages: 432,
      publishedYear: 1954,
      publisher: "George Allen & Unwin",
      language: "English",
      featured: true,
      averageRating: 4.9,
      reviewsCount: 210,
      authorId: authorsMap["J.R.R. Tolkien"],
      categoryId: categoriesMap["fantasy"],
    },
    {
      title: "Clean Architecture: A Craftsman's Guide to Software Structure and Design",
      isbn: "978-0134494166",
      description: "By applying universal rules of software architecture, you can dramatically improve developer productivity throughout the life of any software system.",
      price: 38.00,
      originalPrice: 48.00,
      stock: 25,
      coverImage: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800&q=80",
      pages: 432,
      publishedYear: 2017,
      publisher: "Prentice Hall",
      language: "English",
      featured: false,
      averageRating: 4.75,
      reviewsCount: 42,
      authorId: authorsMap["Robert C. Martin"],
      categoryId: categoriesMap["software-engineering"],
    },
  ];

  const createdBooks = [];
  for (const book of booksData) {
    const created = await prisma.book.create({ data: book });
    createdBooks.push(created);
  }
  console.log(`📖 Created ${createdBooks.length} books`);

  // 6. Create Initial Reviews
  await prisma.review.create({
    data: {
      userId: customer.id,
      bookId: createdBooks[0].id, // Clean Code
      rating: 5,
      comment: "A must-read for any software developer aiming to write readable and maintainable code!",
    },
  });

  await prisma.review.create({
    data: {
      userId: customer.id,
      bookId: createdBooks[4].id, // Atomic Habits
      rating: 5,
      comment: "Completely changed how I approach daily routines and productivity.",
    },
  });

  console.log("⭐ Created initial reviews");

  // 7. Create a Sample Cart for Customer
  const cart = await prisma.cart.create({
    data: {
      userId: customer.id,
      items: {
        create: [
          {
            bookId: createdBooks[0].id, // Clean Code
            quantity: 1,
          },
          {
            bookId: createdBooks[2].id, // Dune
            quantity: 2,
          },
        ],
      },
    },
  });

  console.log("🛒 Created sample shopping cart for customer");

  // 8. Create a Sample Past Order
  await prisma.order.create({
    data: {
      orderNumber: "ORD-2026-00109",
      userId: customer.id,
      status: "DELIVERED",
      totalAmount: 54.98,
      shippingAddress: "742 Evergreen Terrace, Springfield, OR",
      paymentMethod: "CREDIT_CARD",
      paymentStatus: "PAID",
      items: {
        create: [
          {
            bookId: createdBooks[3].id, // 1984
            price: 14.99,
            quantity: 1,
            subtotal: 14.99,
          },
          {
            bookId: createdBooks[0].id, // Clean Code
            price: 39.99,
            quantity: 1,
            subtotal: 39.99,
          },
        ],
      },
    },
  });

  console.log("📦 Created sample past order");
  console.log("✅ Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
