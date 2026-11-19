import { PrismaClient, Role, ProjectCategory, ProjectStatus, ApplicationStatus } from "@prisma/client"
import fs from "fs"
import path from "path"

const prisma = new PrismaClient()

// Helper membuat file PDF minimal yang valid di public/uploads agar bisa dibuka/diunduh saat demo
function ensureDemoPdf(filename: string, studentName: string, nim: string, skills: string[]) {
  const uploadsDir = path.join(process.cwd(), "public", "uploads")
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true })
  }

  const filePath = path.join(uploadsDir, filename)
  const cleanTitle = `Curriculum Vitae - ${studentName} (${nim})`
  const cleanSkills = `Skills: ${skills.join(", ")}`

  const streamContent = `BT
/F1 16 Tf
50 750 Td
(${cleanTitle}) Tj
/F1 11 Tf
0 -28 Td
(${cleanSkills}) Tj
0 -20 Td
(Generated Demo CV for MatchAdemic Platform) Tj
ET`

  const pdfContent = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R >> >> /MediaBox [0 0 612 792] /Contents 5 0 R >> endobj
4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
5 0 obj << /Length ${streamContent.length} >> stream
${streamContent}
endstream endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000229 00000 n 
0000000297 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
${349 + streamContent.length}
%%EOF`

  fs.writeFileSync(filePath, pdfContent, "utf-8")
  return `/uploads/${filename}`
}

async function main() {
  console.log("🧹 Membersihkan data lama...")
  await prisma.application.deleteMany()
  await prisma.project.deleteMany()
  await prisma.studentProfile.deleteMany()
  await prisma.lecturerProfile.deleteMany()
  await prisma.user.deleteMany()

  console.log("👨‍🏫 Membuat 5 akun Dosen...")
  const lecturersData = [
    {
      email: "aris.setyawan@usu.ac.id",
      fullName: "Dr. Aris Setyawan, M.Kom.",
      department: "Teknologi Informasi",
      bio: "Peneliti bidang Computer Vision, Deep Learning, dan Edge AI untuk pertanian presisi.",
      nip: "198204152008121002",
    },
    {
      email: "maya.indah@usu.ac.id",
      fullName: "Dr. Maya Indah, S.T., M.T.",
      department: "Ilmu Komputer",
      bio: "Fokus riset pada Sistem Tertanam, Internet of Things (IoT), dan Jaringan Sensor Nirkabel.",
      nip: "198509212010122004",
    },
    {
      email: "hendra.wijaya@usu.ac.id",
      fullName: "Prof. Dr. Hendra Wijaya, M.Sc.",
      department: "Teknologi Informasi",
      bio: "Guru Besar bidang Data Science, Natural Language Processing, dan Sistem Rekomendasi.",
      nip: "197611032003121001",
    },
    {
      email: "sari.kusuma@usu.ac.id",
      fullName: "Sari Kusuma Wardani, S.Kom., M.Cs.",
      department: "Sistem Informasi",
      bio: "Meneliti Human-Computer Interaction (HCI), EdTech, dan Evaluasi Pengalaman Pengguna.",
      nip: "199002142015042001",
    },
    {
      email: "bambang.hartono@usu.ac.id",
      fullName: "Dr. Eng. Bambang Hartono, M.T.",
      department: "Teknik Elektro",
      bio: "Spesialis Smart Grid, Otomasi Industri, dan Kontrol Cerdas berbasis Mikrokontroler.",
      nip: "198107192006041003",
    },
  ]

  const lecturers = []
  for (const lec of lecturersData) {
    const created = await prisma.user.create({
      data: {
        email: lec.email,
        fullName: lec.fullName,
        role: Role.LECTURER,
        institution: "Universitas Sumatera Utara",
        department: lec.department,
        bio: lec.bio,
        lecturerProfile: {
          create: {
            nip: lec.nip,
            department: lec.department,
            institution: "Universitas Sumatera Utara",
            isVerified: true,
          },
        },
      },
    })
    lecturers.push(created)
  }

  console.log("🎓 Membuat 15 akun Mahasiswa...")
  const studentsData = [
    // 0: AKUN UTAMA DEMO (Ketua Tim Lomba sisa 1 kuota + Pelamar aktif)
    {
      email: "rian.pratama@student.usu.ac.id",
      fullName: "Rian Pratama",
      department: "Teknologi Informasi",
      nim: "231401009",
      gpa: 3.9,
      bio: "Mahasiswa tingkat akhir antusias di bidang full-stack web development, AI terapan, dan kompetisi inovasi digital.",
      skills: ["Next.js", "TypeScript", "Tailwind CSS", "Python", "Figma", "PostgreSQL"],
      hasCv: true,
      summary: "Pengembang Full-Stack & AI dengan pengalaman membangun aplikasi Next.js dan model Computer Vision.",
    },
    // 1 - 2: Anggota yang SUDAH DITERIMA di tim lomba Rian (2/3 kuota terisi)
    {
      email: "siti.nurhaliza@student.usu.ac.id",
      fullName: "Siti Nurhaliza",
      department: "Teknologi Informasi",
      nim: "231401014",
      gpa: 3.88,
      bio: "Fokus pada Machine Learning, pengolahan citra digital, dan analisis dataset.",
      skills: ["Python", "PyTorch", "OpenCV", "Data Analytics", "SQL"],
      hasCv: true,
      summary: "Asisten laboratorium pengolahan citra dengan keahlian PyTorch dan ekstraksi fitur visual.",
    },
    {
      email: "nadia.putri@student.usu.ac.id",
      fullName: "Nadia Putri Ramadhani",
      department: "Sistem Informasi",
      nim: "231402022",
      gpa: 3.82,
      bio: "UI/UX Designer dan Product Strategist untuk aplikasi mobile dan web.",
      skills: ["Figma", "UI/UX Design", "User Research", "Design System", "Canva"],
      hasCv: true,
      summary: "Desainer produk digital berpengalaman menyusun wireframe, prototipe interaktif, dan pitch deck lomba.",
    },
    // 3 - 4: Kandidat PENDING di tim lomba Rian (siap klik Terima -> Auto-Close 3/3!)
    {
      email: "budi.santoso@student.usu.ac.id",
      fullName: "Budi Santoso",
      department: "Ilmu Komputer",
      nim: "231401031",
      gpa: 3.79,
      bio: "Backend engineer dan pengembang model AI ringan untuk perangkat edge.",
      skills: ["Python", "FastAPI", "TensorFlow", "Docker", "PostgreSQL"],
      hasCv: true,
      summary: "Backend & ML Engineer terbiasa membangun REST API cepat dan deployment model AI.",
    },
    {
      email: "clara.sihombing@student.usu.ac.id",
      fullName: "Clara Elisabeth Sihombing",
      department: "Teknologi Informasi",
      nim: "231401045",
      gpa: 3.92,
      bio: "Frontend developer dengan minat pada visualisasi data interaktif dan Next.js.",
      skills: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Chart.js"],
      hasCv: true,
      summary: "Frontend Engineer dengan IPK 3.92 dan portofolio dashboard analitik berbasis React/Next.js.",
    },
    // 5 - 6: Mahasiswa BELUM UPLOAD CV (untuk uji proteksi wajib CV)
    {
      email: "rafi.akbar@student.usu.ac.id",
      fullName: "Rafi Akbar Siregar",
      department: "Teknologi Informasi",
      nim: "241401088",
      gpa: 3.55,
      bio: "Mahasiswa baru yang ingin mulai mengikuti riset dosen.",
      skills: [],
      hasCv: false,
      summary: null,
    },
    {
      email: "putri.wulandari@student.usu.ac.id",
      fullName: "Putri Wulandari",
      department: "Ilmu Komputer",
      nim: "241401092",
      gpa: 3.68,
      bio: "Tertarik belajar pengembangan web dan desain antarmuka.",
      skills: [],
      hasCv: false,
      summary: null,
    },
    // 7 - 9: Mahasiswa PEMULA FRIENDLY (Semester awal, skill dasar)
    {
      email: "dimas.prayoga@student.usu.ac.id",
      fullName: "Dimas Prayoga",
      department: "Teknologi Informasi",
      nim: "251401011",
      gpa: 3.74,
      bio: "Mahasiswa semester 3 yang antusias belajar bisnis digital dan presentasi.",
      skills: ["Business Plan", "Public Speaking", "Canva", "Microsoft Office"],
      hasCv: true,
      summary: "Mahasiswa aktif organisasi dengan kemampuan menyusun Business Model Canvas dan pitching.",
    },
    {
      email: "alya.rahma@student.usu.ac.id",
      fullName: "Alya Rahma Nasution",
      department: "Sistem Informasi",
      nim: "251402019",
      gpa: 3.81,
      bio: "Tertarik pada riset pasar, penulisan karya tulis ilmiah, dan desain UI.",
      skills: ["Academic Writing", "Figma", "Data Analysis", "Teamwork"],
      hasCv: true,
      summary: "Penulis KTI dan desainer pemula yang teliti dalam riset literatur dan dokumentasi.",
    },
    {
      email: "kevin.tampubolon@student.usu.ac.id",
      fullName: "Kevin Josua Tampubolon",
      department: "Teknologi Informasi",
      nim: "251401027",
      gpa: 3.62,
      bio: "Belajar dasar pemrograman web dan struktur data.",
      skills: ["HTML/CSS", "JavaScript", "Git", "Python"],
      hasCv: true,
      summary: "Mahasiswa semester awal dengan dasar pemrograman Python dan web frontend.",
    },
    // 10 - 14: Mahasiswa SPESIALIS (IoT, Mobile, NLP, Bisnis, Cyber/Network)
    {
      email: "farhan.lubis@student.usu.ac.id",
      fullName: "Farhan Fadillah Lubis",
      department: "Teknik Elektro",
      nim: "220402015",
      gpa: 3.84,
      bio: "Pengembang sistem IoT, ESP32, dan sensor lingkungan terintegrasi cloud.",
      skills: ["ESP32", "Arduino", "C++", "MQTT", "Node.js", "IoT"],
      hasCv: true,
      summary: "Spesialis hardware & IoT dengan pengalaman merancang sistem monitoring real-time.",
    },
    {
      email: "zahra.amalia@student.usu.ac.id",
      fullName: "Zahra Amalia Harahap",
      department: "Ilmu Komputer",
      nim: "231401053",
      gpa: 3.94,
      bio: "Fokus pada Natural Language Processing (NLP), LLM, dan analisis sentimen.",
      skills: ["Python", "NLP", "PyTorch", "HuggingFace", "Data Analytics"],
      hasCv: true,
      summary: "Peneliti muda NLP dengan publikasi internal pemrosesan bahasa Indonesia.",
    },
    {
      email: "reza.pahlevi@student.usu.ac.id",
      fullName: "Reza Pahlevi Ginting",
      department: "Teknologi Informasi",
      nim: "231401061",
      gpa: 3.71,
      bio: "Mobile developer lintas platform menggunakan Flutter dan Laravel API.",
      skills: ["Flutter", "Dart", "Laravel", "PHP", "MySQL", "REST API"],
      hasCv: true,
      summary: "Mobile & Backend Developer berpengalaman merilis aplikasi Android terintegrasi Laravel.",
    },
    {
      email: "intan.permata@student.usu.ac.id",
      fullName: "Intan Permata Sari",
      department: "Manajemen",
      nim: "230502040",
      gpa: 3.89,
      bio: "Hustler & Business Analyst untuk kompetisi Business Case dan Startup.",
      skills: ["Business Model Canvas", "Financial Modeling", "Pitching", "Market Research"],
      hasCv: true,
      summary: "Finalis kompetisi bisnis nasional dengan keahlian validasi pasar dan proyeksi keuangan.",
    },
    {
      email: "bagas.pratama@student.usu.ac.id",
      fullName: "Bagas Adi Nugroho",
      department: "Teknologi Informasi",
      nim: "221401077",
      gpa: 3.76,
      bio: "Network engineer dan administrator server Linux.",
      skills: ["Linux", "Network Configuration", "Docker", "Python", "Cybersecurity"],
      hasCv: true,
      summary: "Asisten praktikum jaringan komputer dengan keahlian konfigurasi VLAN, SDN, dan server.",
    },
  ]

  const students = []
  for (const stu of studentsData) {
    const resumeUrl = stu.hasCv
      ? ensureDemoPdf(`cv_${stu.nim}.pdf`, stu.fullName, stu.nim, stu.skills)
      : null

    const created = await prisma.user.create({
      data: {
        email: stu.email,
        fullName: stu.fullName,
        role: Role.STUDENT,
        institution: "Universitas Sumatera Utara",
        department: stu.department,
        bio: stu.bio,
        studentProfile: {
          create: {
            nim: stu.nim,
            gpa: stu.gpa,
            resumeUrl,
            parsedSkills: stu.skills,
            parsedSummary: stu.summary,
            rawCvText: stu.hasCv
              ? `${stu.fullName} | NIM: ${stu.nim} | IPK: ${stu.gpa} | Keahlian: ${stu.skills.join(", ")}`
              : null,
          },
        },
      },
    })
    students.push(created)
  }

  console.log("📚 Membuat 6 Proyek Riset Dosen & 5 Tim Lomba Mahasiswa...")

  // --- 6 PROYEK RISET DOSEN ---
  const res1 = await prisma.project.create({
    data: {
      title: "Deteksi Multi-Objek Biji Tanaman Fabaceae Berbasis Hybrid YOLOv8 & EdgeNeXt",
      description:
        "Penelitian kolaboratif pengembangan model deep learning ringan untuk klasifikasi dan penghitungan biji koleksi botani pada perangkat mobile Android.",
      requirements: ["Python", "PyTorch", "OpenCV", "Computer Vision"],
      category: ProjectCategory.RESEARCH,
      tags: ["Computer Vision", "Deep Learning", "Mobile AI"],
      status: ProjectStatus.OPEN,
      maxApplicants: 3,
      openForBeginners: false,
      authorId: lecturers[0].id, // Dr. Aris
    },
  })

  const res2 = await prisma.project.create({
    data: {
      title: "Sistem Pemantauan Kualitas Air Tambak Udang Real-Time Berbasis IoT & LoRa",
      description:
        "Perancangan node sensor pH, suhu, dan oksigen terlarut berbasis mikrokontroler ESP32 dengan dashboard peringatan dini berbasis web.",
      requirements: ["ESP32", "IoT", "Node.js", "MQTT"],
      category: ProjectCategory.RESEARCH,
      tags: ["IoT", "Smart Aquaculture", "Embedded System"],
      status: ProjectStatus.OPEN,
      maxApplicants: 2,
      openForBeginners: true,
      authorId: lecturers[1].id, // Dr. Maya
    },
  })

  const res3 = await prisma.project.create({
    data: {
      title: "Analisis Sentimen & Ekstraksi Topik Ulasan Layanan Publik Berbahasa Daerah",
      description:
        "Eksplorasi fine-tuning model Transformer multibahasa untuk memetakan aspirasi masyarakat dari media sosial secara otomatis.",
      requirements: ["Python", "NLP", "Data Analytics", "PyTorch"],
      category: ProjectCategory.RESEARCH,
      tags: ["NLP", "Data Science", "LLM"],
      status: ProjectStatus.OPEN,
      maxApplicants: 3,
      openForBeginners: false,
      authorId: lecturers[2].id, // Prof. Hendra
    },
  })

  const res4 = await prisma.project.create({
    data: {
      title: "Evaluasi Usability & Aksesibilitas Platform Pembelajaran Adaptif Mahasiswa",
      description:
        "Studi eksperimental pengujian antarmuka aplikasi edukasi menggunakan metode eye-tracking dan System Usability Scale (SUS).",
      requirements: ["Figma", "UI/UX Design", "User Research", "Academic Writing"],
      category: ProjectCategory.RESEARCH,
      tags: ["UI/UX", "EdTech", "HCI"],
      status: ProjectStatus.OPEN,
      maxApplicants: 2,
      openForBeginners: true,
      authorId: lecturers[3].id, // Bu Sari
    },
  })

  const res5 = await prisma.project.create({
    data: {
      title: "Optimasi Distribusi Energi Mikrogrid Kampus Menggunakan Reinforcement Learning",
      description:
        "Simulasi penjadwalan beban listrik gedung perkuliahan untuk efisiensi konsumsi daya pada jam puncak.",
      requirements: ["Python", "Data Analysis", "IoT"],
      category: ProjectCategory.RESEARCH,
      tags: ["Smart Grid", "Energy AI"],
      status: ProjectStatus.OPEN,
      maxApplicants: 2,
      openForBeginners: true,
      authorId: lecturers[4].id, // Dr. Bambang
    },
  })

  const res6 = await prisma.project.create({
    data: {
      title: "Arsitektur Software-Defined Networking (SDN) untuk Keamanan Jaringan Kampus",
      description:
        "Implementasi kontroler Ryu dan simulasi Mininet untuk mitigasi trafik anomali antar fakultas.",
      requirements: ["Linux", "Network Configuration", "Python"],
      category: ProjectCategory.RESEARCH,
      tags: ["Networking", "SDN", "Cybersecurity"],
      status: ProjectStatus.CLOSED,
      maxApplicants: 1,
      openForBeginners: false,
      authorId: lecturers[0].id, // Dr. Aris (Sudah penuh 1/1)
    },
  })

  // --- 5 TIM LOMBA MAHASISWA ---
  // LOMBA 1: TIM MILIK RIAN PRATAMA (SISA 1 KUOTA: 2/3 ACCEPTED + 2 PENDING -> SIAP TEST AUTO-CLOSE!)
  const comp1 = await prisma.project.create({
    data: {
      title: "Tim Hackathon GEMASTIK: AgriSense AI (Deteksi Dini Hama Padi)",
      description:
        "Mencari 1 rekan lagi (Backend AI / Frontend Next.js) untuk melengkapi tim menuju babak final GEMASTIK divisi Piranti Cerdas & AI.",
      requirements: ["Next.js", "Python", "TypeScript", "Figma"],
      category: ProjectCategory.COMPETITION,
      tags: ["GEMASTIK", "Hackathon", "AI"],
      status: ProjectStatus.OPEN,
      maxApplicants: 3, // 2 sudah ACCEPTED (Siti & Nadia), sisa 1 slot!
      openForBeginners: false,
      authorId: students[0].id, // Rian Pratama
    },
  })

  // LOMBA 2: PEMULA FRIENDLY (Business Plan)
  const comp2 = await prisma.project.create({
    data: {
      title: "Tim Lomba Business Plan Nasional: EcoLoop Circular Packaging",
      description:
        "Terbuka untuk mahasiswa semester awal yang ingin belajar menyusun BMC, riset pasar, dan desain pitch deck untuk kompetisi kewirausahaan.",
      requirements: ["Business Plan", "Canva", "Public Speaking", "Market Research"],
      category: ProjectCategory.COMPETITION,
      tags: ["Business Plan", "Startup", "Sustainability"],
      status: ProjectStatus.OPEN,
      maxApplicants: 3,
      openForBeginners: true,
      authorId: students[13].id, // Intan Permata
    },
  })

  // LOMBA 3: UI/UX DESIGN CHALLENGE (Pemula Friendly)
  const comp3 = await prisma.project.create({
    data: {
      title: "Tim UI/UX Design Challenge: Aplikasi Inklusi Keuangan Difabel",
      description:
        "Membangun prototipe mobile banking ramah aksesibilitas. Cocok bagi yang suka eksplorasi Figma dan riset pengguna.",
      requirements: ["Figma", "UI/UX Design", "User Research"],
      category: ProjectCategory.COMPETITION,
      tags: ["UI/UX", "Design Challenge", "Accessibility"],
      status: ProjectStatus.OPEN,
      maxApplicants: 2,
      openForBeginners: true,
      authorId: students[2].id, // Nadia Putri
    },
  })

  // LOMBA 4: MOBILE APP DEVELOPMENT
  const comp4 = await prisma.project.create({
    data: {
      title: "Tim Kompetisi Inovasi Digital: TemanLansia Health Tracker",
      description:
        "Membutuhkan developer Flutter dan UI designer untuk membangun aplikasi pengingat obat dan konsultasi keluarga.",
      requirements: ["Flutter", "Laravel", "Figma", "REST API"],
      category: ProjectCategory.COMPETITION,
      tags: ["Mobile App", "HealthTech", "Flutter"],
      status: ProjectStatus.OPEN,
      maxApplicants: 3,
      openForBeginners: false,
      authorId: students[12].id, // Reza Pahlevi
    },
  })

  // LOMBA 5: TIM SUDAH PENUH (CLOSED)
  const comp5 = await prisma.project.create({
    data: {
      title: "Tim Capture The Flag (CTF) Cyber Defense National",
      description:
        "Tim keamanan siber fokus pada kategori Web Exploitation, Cryptography, dan Network Forensics.",
      requirements: ["Linux", "Cybersecurity", "Python"],
      category: ProjectCategory.COMPETITION,
      tags: ["CTF", "Cybersecurity"],
      status: ProjectStatus.CLOSED,
      maxApplicants: 2,
      openForBeginners: false,
      authorId: students[14].id, // Bagas
    },
  })

  console.log("📝 Membuat data Lamaran & Hasil AI Matchmaking...")
  await prisma.application.createMany({
    data: [
      // === LAMARAN PADA TIM LOMBA RIAN (comp1 - Kuota 3: 2 ACCEPTED + 2 PENDING) ===
      {
        projectId: comp1.id,
        applicantId: students[1].id, // Siti Nurhaliza (ACCEPTED 1/3)
        status: ApplicationStatus.ACCEPTED,
        matchScore: 91.5,
        matchReason: "Memiliki keahlian Python & OpenCV yang sangat relevan untuk modul visi komputer AgriSense.",
      },
      {
        projectId: comp1.id,
        applicantId: students[2].id, // Nadia Putri (ACCEPTED 2/3)
        status: ApplicationStatus.ACCEPTED,
        matchScore: 88.0,
        matchReason: "Menguasai Figma & UI/UX Design untuk merancang antarmuka aplikasi dan pitch deck tim.",
      },
      {
        projectId: comp1.id,
        applicantId: students[3].id, // Budi Santoso (PENDING - Kandidat siap diterima!)
        status: ApplicationStatus.PENDING,
        matchScore: 86.5,
        matchReason: "Keahlian Python, FastAPI, dan TensorFlow sangat mendukung integrasi backend model AI.",
      },
      {
        projectId: comp1.id,
        applicantId: students[4].id, // Clara Sihombing (PENDING - Kandidat siap diterima!)
        status: ApplicationStatus.PENDING,
        matchScore: 94.0,
        matchReason: "Profil CV memiliki keahlian Next.js, TypeScript, Tailwind CSS (3/4 kriteria utama) didukung IPK 3.92.",
      },

      // === LAMARAN MILIK RIAN PRATAMA KE PROYEK LAIN ===
      {
        projectId: res1.id, // Rian melamar riset Dr. Aris (PENDING)
        applicantId: students[0].id,
        status: ApplicationStatus.PENDING,
        matchScore: 84.5,
        matchReason: "Memiliki dasar Python dan pengalaman pengembangan sistem AI terapan dengan IPK 3.90.",
      },
      {
        projectId: comp3.id, // Rian diterima di tim UI/UX Nadia (ACCEPTED)
        applicantId: students[0].id,
        status: ApplicationStatus.ACCEPTED,
        matchScore: 89.0,
        matchReason: "Menguasai Figma dan frontend prototyping untuk membantu implementasi interaktif.",
      },

      // === LAMARAN PADA PROYEK RISET DOSEN (Untuk demo akun Dosen) ===
      {
        projectId: res1.id, // Siti diterima di riset Dr. Aris (1/3 terisi)
        applicantId: students[1].id,
        status: ApplicationStatus.ACCEPTED,
        matchScore: 96.0,
        matchReason: "Memenuhi 4/4 kriteria utama (Python, PyTorch, OpenCV, Computer Vision) didukung IPK 3.88.",
      },
      {
        projectId: res1.id, // Budi melamar riset Dr. Aris (PENDING)
        applicantId: students[3].id,
        status: ApplicationStatus.PENDING,
        matchScore: 81.0,
        matchReason: "Menguasai Python dan TensorFlow dengan pengalaman deployment model deep learning.",
      },
      {
        projectId: res2.id, // Farhan melamar riset IoT Dr. Maya (PENDING)
        applicantId: students[10].id,
        status: ApplicationStatus.PENDING,
        matchScore: 97.5,
        matchReason: "Memenuhi 4/4 kriteria utama (ESP32, IoT, Node.js, MQTT) didukung IPK 3.84.",
      },
      {
        projectId: res3.id, // Zahra diterima di riset NLP Prof. Hendra
        applicantId: students[11].id,
        status: ApplicationStatus.ACCEPTED,
        matchScore: 98.0,
        matchReason: "Memenuhi seluruh kriteria NLP & PyTorch dengan IPK 3.94.",
      },
      {
        projectId: res4.id, // Alya melamar riset HCI Bu Sari (PENDING)
        applicantId: students[8].id,
        status: ApplicationStatus.PENDING,
        matchScore: 87.0,
        matchReason: "Menguasai Figma dan Academic Writing untuk pengujian usability.",
      },
      {
        projectId: res6.id, // Bagas mengisi 1/1 slot riset SDN (CLOSED)
        applicantId: students[14].id,
        status: ApplicationStatus.ACCEPTED,
        matchScore: 95.0,
        matchReason: "Asisten praktikum jaringan dengan keahlian Linux dan Network Configuration.",
      },

      // === LAMARAN PADA TIM LOMBA LAIN ===
      {
        projectId: comp2.id, // Dimas (Pemula) melamar tim Business Plan Intan
        applicantId: students[7].id,
        status: ApplicationStatus.PENDING,
        matchScore: 92.0,
        matchReason: "Memenuhi 3/4 kriteria (Business Plan, Canva, Public Speaking) dan cocok untuk kategori pemula.",
      },
      {
        projectId: comp5.id, // Kevin & Farhan mengisi penuh tim CTF (2/2 CLOSED)
        applicantId: students[9].id,
        status: ApplicationStatus.ACCEPTED,
        matchScore: 78.0,
        matchReason: "Memiliki dasar Python dan Git untuk kolaborasi tim.",
      },
      {
        projectId: comp5.id,
        applicantId: students[10].id,
        status: ApplicationStatus.ACCEPTED,
        matchScore: 82.0,
        matchReason: "Pengalaman pemrograman sistem tingkat rendah.",
      },
    ],
  })

  console.log("✅ Seeding selesai! 20 user (15 Mahasiswa + 5 Dosen), 11 proyek, dan file CV PDF siap digunakan.")
}

main()
  .catch((e) => {
    console.error("❌ Error saat seeding:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })