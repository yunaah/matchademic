import { PrismaClient, Role, ProjectCategory, ApplicationStatus } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Memulai proses seeding data dummy fiksi...")

  // Reset data lama
  await prisma.application.deleteMany()
  await prisma.project.deleteMany()
  await prisma.studentProfile.deleteMany()
  await prisma.lecturerProfile.deleteMany()
  await prisma.user.deleteMany()

  // 1. BUAT SUPER-ADMIN
  await prisma.user.create({
    data: {
      email: "admin@matchademic.ac.id",
      fullName: "Super Admin MatchAdemic",
      role: Role.ADMIN,
      institution: "Universitas Nusantara",
    },
  })

  // 2. BUAT DOSEN FIKSI
  const lecturer1 = await prisma.user.create({
    data: {
      email: "aris.setyawan@nusantara.ac.id",
      fullName: "Dr. Aris Setyawan, M.Kom.",
      role: Role.LECTURER,
      department: "Teknologi Informasi",
      institution: "Universitas Nusantara",
      bio: "Dosen & Peneliti Laboratorium Computer Vision.",
      lecturerProfile: {
        create: {
          nip: "198503152010121001",
          department: "Teknologi Informasi",
          institution: "Universitas Nusantara",
          isVerified: true,
        },
      },
    },
  })

  const lecturer2 = await prisma.user.create({
    data: {
      email: "maya.indah@nusantara.ac.id",
      fullName: "Dr. Maya Indah, S.T., M.T.",
      role: Role.LECTURER,
      department: "Teknik Elektro",
      institution: "Universitas Nusantara",
      bio: "Dosen Peneliti Sistem Cerdas & IoT.",
      lecturerProfile: {
        create: {
          nip: "198807222014042002",
          department: "Teknik Elektro",
          institution: "Universitas Nusantara",
          isVerified: true,
        },
      },
    },
  })

  // 3. BUAT MAHASISWA FIKSI
  const studentRian = await prisma.user.create({
    data: {
      email: "rian.pratama@student.ac.id",
      fullName: "Rian Pratama",
      role: Role.STUDENT,
      department: "Teknologi Informasi",
      institution: "Universitas Nusantara",
      bio: "Mahasiswa antusias di bidang web development dan produk bisnis digital.",
      studentProfile: {
        create: {
          nim: "231401001",
          gpa: 3.85,
          parsedSkills: ["Next.js", "Tailwind CSS", "TypeScript", "Figma"],
          parsedSummary: "Memiliki pengalaman dalam pengembangan aplikasi web modern dengan Next.js.",
        },
      },
    },
  })

  const studentSiti = await prisma.user.create({
    data: {
      email: "siti.nurhaliza@student.ac.id",
      fullName: "Siti Nurhaliza",
      role: Role.STUDENT,
      department: "Sistem Informasi",
      institution: "Universitas Nusantara",
      bio: "Fokus pada perancangan antarmuka pengguna dan analisis UX.",
      studentProfile: {
        create: {
          nim: "231401002",
          gpa: 3.75,
          parsedSkills: ["UI/UX Design", "User Research", "Copywriting", "Figma"],
          parsedSummary: "Spesialis UI/UX design dengan portofolio riset pengguna.",
        },
      },
    },
  })

  const studentBudi = await prisma.user.create({
    data: {
      email: "budi.santoso@student.ac.id",
      fullName: "Budi Santoso",
      role: Role.STUDENT,
      department: "Teknik Informatika",
      institution: "Universitas Nusantara",
      bio: "Tertarik pada riset Artificial Intelligence dan Computer Vision.",
      studentProfile: {
        create: {
          nim: "231401003",
          gpa: 3.90,
          parsedSkills: ["Python", "PyTorch", "OpenCV", "Machine Learning"],
          parsedSummary: "Pengembang AI berfokus pada arsitektur Deep Learning dan Computer Vision.",
        },
      },
    },
  })

  // 4. BUAT PROJEK RISET DOSEN
  const research1 = await prisma.project.create({
    data: {
      title: "Pengembangan Model Computer Vision Klasifikasi Biji Fabaceae",
      description: "Riset klasifikasi 76 spesies biji-bijian menggunakan arsitektur EdgeNeXt dan YOLO untuk perangkat mobile Android.",
      category: ProjectCategory.RESEARCH,
      tags: ["Teknologi Informasi", "Computer Vision", "AI/ML", "Python"],
      requirements: ["Python", "OpenCV", "PyTorch", "Android Development"],
      maxApplicants: 3,
      authorId: lecturer1.id,
    },
  })

  const research2 = await prisma.project.create({
    data: {
      title: "Monitoring Irigasi Berbasis IoT & Edge AI",
      description: "Implementasi jaringan sensor nirkabel dan mikrokontroler untuk deteksi kelembaban tanah dan otomasi irigasi pertanian.",
      category: ProjectCategory.RESEARCH,
      tags: ["Teknologi Informasi", "Agrikultur & Pangan", "IoT", "Embedded System", "C++"],
      requirements: ["C++", "Arduino/ESP32", "MQTT", "Python"],
      maxApplicants: 2,
      authorId: lecturer2.id,
    },
  })

  // 5. BUAT TIM LOMBA MAHASISWA
  const comp1 = await prisma.project.create({
    data: {
      title: "Java Business Competition 2026 - NAILOOP",
      description: "Mencari 1 UI/UX Designer & Frontend Developer untuk merancang prototype platform circular economy press-on nails.",
      category: ProjectCategory.COMPETITION,
      tags: ["Teknologi Informasi", "Marketing & Bisnis", "Business Plan", "UI/UX", "Web Dev"],
      requirements: ["Figma", "Next.js", "Tailwind CSS"],
      maxApplicants: 5,
      openForBeginners: true,
      authorId: studentRian.id,
    },
  })

  // 6. BUAT DATA LAMARAN (APPLICATIONS)
  await prisma.application.create({
    data: {
      projectId: research1.id,
      applicantId: studentRian.id,
      status: ApplicationStatus.PENDING,
      coverNote: "Saya berminat membantu riset klasifikasi ini karena memiliki latar belakang pemrograman Python.",
      matchScore: 85.5,
      matchReason: "Sangat cocok untuk pengembangan antarmuka dan integrasi skrip Python.",
    },
  })

  await prisma.application.create({
    data: {
      projectId: comp1.id,
      applicantId: studentSiti.id,
      status: ApplicationStatus.ACCEPTED,
      coverNote: "Saya ingin bergabung sebagai UI/UX designer untuk merancang prototype NAILOOP.",
      matchScore: 94.0,
      matchReason: "Memiliki keahlian Figma dan User Research yang sesuai dengan kebutuhan kriteria tim.",
    },
  })

  await prisma.application.create({
    data: {
      projectId: research2.id,
      applicantId: studentBudi.id,
      status: ApplicationStatus.PENDING,
      coverNote: "Saya tertarik dengan implementasi Edge AI pada jaringan sensor irigasi.",
      matchScore: 90.0,
      matchReason: "Background Machine Learning dan PyTorch sangat kuat.",
    },
  })

  console.log("✅ Seed data fiksi berhasil dibuat sempurna!")
}

main()
  .catch((e) => {
    console.error("❌ Error saat seeding:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })