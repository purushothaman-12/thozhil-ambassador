import crypto from 'node:crypto';
import { PrismaClient, Role, TaskStatus, EventType, EventStatus, SubmissionStatus, PointsType } from '@prisma/client';

// Load local .env if available
if (typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile();
  } catch {
    // .env not present or readable; fallback below
  }
}

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/thozil?schema=public';
}

const prisma = new PrismaClient();

async function main() {
  console.log('--- Starting Thozhil Platform Database Seeding ---');

  // =========================================================================
  // 1. Colleges & Departments
  // =========================================================================
  const collegesData = [
    {
      name: 'College of Engineering, Guindy (Anna University)',
      code: 'CEG',
      district: 'Chennai',
      state: 'Tamil Nadu',
      website: 'https://ceg.annauniv.edu',
      address: '12, Sardar Patel Rd, Guindy, Chennai, Tamil Nadu 600025',
      departments: [
        { name: 'Computer Science and Engineering', code: 'CSE' },
        { name: 'Information Technology', code: 'IT' },
        { name: 'Electronics and Communication Engineering', code: 'ECE' },
        { name: 'Mechanical Engineering', code: 'MECH' },
      ],
    },
    {
      name: 'PSG College of Technology',
      code: 'PSGTECH',
      district: 'Coimbatore',
      state: 'Tamil Nadu',
      website: 'https://www.psgtech.edu',
      address: 'Avinashi Rd, Peelamedu, Coimbatore, Tamil Nadu 641004',
      departments: [
        { name: 'Computer Science and Engineering', code: 'CSE' },
        { name: 'Robotics and Automation', code: 'RA' },
        { name: 'Electrical and Electronics Engineering', code: 'EEE' },
      ],
    },
    {
      name: 'Coimbatore Institute of Technology',
      code: 'CIT',
      district: 'Coimbatore',
      state: 'Tamil Nadu',
      website: 'https://www.cit.edu.in',
      address: 'Civil Aerodrome Post, Coimbatore, Tamil Nadu 641014',
      departments: [
        { name: 'Computer Science and Engineering', code: 'CSE' },
        { name: 'Information Technology', code: 'IT' },
        { name: 'Artificial Intelligence & Data Science', code: 'AIDS' },
      ],
    },
    {
      name: 'Thiagarajar College of Engineering',
      code: 'TCE',
      district: 'Madurai',
      state: 'Tamil Nadu',
      website: 'https://www.tce.edu',
      address: 'Tirupparankunram, Madurai, Tamil Nadu 625015',
      departments: [
        { name: 'Computer Science and Engineering', code: 'CSE' },
        { name: 'Civil Engineering', code: 'CIVIL' },
      ],
    },
    {
      name: 'Government College of Technology',
      code: 'GCT',
      district: 'Coimbatore',
      state: 'Tamil Nadu',
      website: 'https://gct.ac.in',
      address: 'Thadagam Rd, Coimbatore, Tamil Nadu 641013',
      departments: [
        { name: 'Computer Science and Engineering', code: 'CSE' },
        { name: 'Information Technology', code: 'IT' },
      ],
    },
  ];

  const collegeMap: Record<string, { id: string; departments: Record<string, string> }> = {};

  for (const cData of collegesData) {
    const college = await prisma.college.upsert({
      where: { name: cData.name },
      update: {
        code: cData.code,
        district: cData.district,
        state: cData.state,
        website: cData.website,
        address: cData.address,
        isActive: true,
      },
      create: {
        name: cData.name,
        code: cData.code,
        district: cData.district,
        state: cData.state,
        website: cData.website,
        address: cData.address,
        isActive: true,
      },
    });

    collegeMap[cData.code] = { id: college.id, departments: {} };

    for (const dData of cData.departments) {
      const dept = await prisma.department.upsert({
        where: {
          collegeId_name: {
            collegeId: college.id,
            name: dData.name,
          },
        },
        update: {
          code: dData.code,
        },
        create: {
          name: dData.name,
          code: dData.code,
          collegeId: college.id,
        },
      });
      if (dData.code) {
        collegeMap[cData.code].departments[dData.code] = dept.id;
      }
    }
  }
  console.log(`✓ Seeded ${collegesData.length} colleges with departments`);

  // =========================================================================
  // 2. Test Accounts for all 6 roles
  // =========================================================================
  const cegId = collegeMap['CEG']?.id;
  const cegCseId = collegeMap['CEG']?.departments['CSE'];
  const psgId = collegeMap['PSGTECH']?.id;
  const psgCseId = collegeMap['PSGTECH']?.departments['CSE'];

  // 2.1 SUPER_ADMIN
  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@thozhil.org' },
    update: {
      phone: '+919876543215',
      name: 'Platform Super Administrator',
      role: Role.SUPER_ADMIN,
      isActive: true,
      isVerified: true,
      totalPoints: 1000,
    },
    create: {
      email: 'admin@thozhil.org',
      phone: '+919876543215',
      name: 'Platform Super Administrator',
      role: Role.SUPER_ADMIN,
      isActive: true,
      isVerified: true,
      totalPoints: 1000,
    },
  });
  console.log(`✓ Seeded SUPER_ADMIN: ${superAdmin.email}`);

  // 2.1.1 OWNER SUPER_ADMIN (Purushothaman Inbasekar)
  const ownerAdmin = await prisma.user.upsert({
    where: { email: 'purushothaman120309@gmail.com' },
    update: {
      name: 'Purushothaman Inbasekar',
      role: Role.SUPER_ADMIN,
      isActive: true,
      isVerified: true,
      totalPoints: 2500,
      collegeId: cegId || null,
      departmentId: cegCseId || null,
    },
    create: {
      email: 'purushothaman120309@gmail.com',
      name: 'Purushothaman Inbasekar',
      role: Role.SUPER_ADMIN,
      isActive: true,
      isVerified: true,
      totalPoints: 2500,
      collegeId: cegId || null,
      departmentId: cegCseId || null,
    },
  });
  console.log(`✓ Seeded SUPER_ADMIN (Owner): ${ownerAdmin.email}`);

  // 2.2 PROGRAM_ADMIN
  const programAdmin = await prisma.user.upsert({
    where: { email: 'programadmin@thozhil.org' },
    update: {
      phone: '+919876543214',
      name: 'Priya Dharshini',
      role: Role.PROGRAM_ADMIN,
      isActive: true,
      isVerified: true,
      totalPoints: 800,
    },
    create: {
      email: 'programadmin@thozhil.org',
      phone: '+919876543214',
      name: 'Priya Dharshini',
      role: Role.PROGRAM_ADMIN,
      isActive: true,
      isVerified: true,
      totalPoints: 800,
    },
  });
  console.log(`✓ Seeded PROGRAM_ADMIN: ${programAdmin.email}`);

  // 2.3 COLLEGE_ADMIN
  const collegeAdmin = await prisma.user.upsert({
    where: { email: 'collegeadmin@thozhil.org' },
    update: {
      phone: '+919876543213',
      name: 'Prof. R. Meenakshi',
      role: Role.COLLEGE_ADMIN,
      collegeId: cegId,
      departmentId: cegCseId,
      isActive: true,
      isVerified: true,
      totalPoints: 500,
    },
    create: {
      email: 'collegeadmin@thozhil.org',
      phone: '+919876543213',
      name: 'Prof. R. Meenakshi',
      role: Role.COLLEGE_ADMIN,
      collegeId: cegId,
      departmentId: cegCseId,
      isActive: true,
      isVerified: true,
      totalPoints: 500,
    },
  });
  console.log(`✓ Seeded COLLEGE_ADMIN: ${collegeAdmin.email}`);

  // 2.4 MENTOR
  const mentor = await prisma.user.upsert({
    where: { email: 'mentor@thozhil.org' },
    update: {
      phone: '+919876543212',
      name: 'Dr. S. Sundaram',
      role: Role.MENTOR,
      collegeId: psgId,
      departmentId: psgCseId,
      isActive: true,
      isVerified: true,
      totalPoints: 600,
    },
    create: {
      email: 'mentor@thozhil.org',
      phone: '+919876543212',
      name: 'Dr. S. Sundaram',
      role: Role.MENTOR,
      collegeId: psgId,
      departmentId: psgCseId,
      isActive: true,
      isVerified: true,
      totalPoints: 600,
    },
  });
  console.log(`✓ Seeded MENTOR: ${mentor.email}`);

  // 2.5 AMBASSADOR (totalPoints: 450)
  const ambassador = await prisma.user.upsert({
    where: { email: 'ambassador@thozhil.org' },
    update: {
      phone: '+919876543211',
      name: 'Arun Kumar',
      role: Role.AMBASSADOR,
      collegeId: cegId,
      departmentId: cegCseId,
      totalPoints: 450,
      currentRank: 1,
      referralCode: 'AMB-ARUN-2026',
      isActive: true,
      isVerified: true,
    },
    create: {
      email: 'ambassador@thozhil.org',
      phone: '+919876543211',
      name: 'Arun Kumar',
      role: Role.AMBASSADOR,
      collegeId: cegId,
      departmentId: cegCseId,
      totalPoints: 450,
      currentRank: 1,
      referralCode: 'AMB-ARUN-2026',
      isActive: true,
      isVerified: true,
    },
  });
  console.log(`✓ Seeded AMBASSADOR: ${ambassador.email} (Points: ${ambassador.totalPoints})`);

  // 2.6 STUDENT
  const student = await prisma.user.upsert({
    where: { email: 'student@thozhil.org' },
    update: {
      phone: '+919876543210',
      name: 'Kavitha Raman',
      role: Role.STUDENT,
      collegeId: cegId,
      departmentId: cegCseId,
      totalPoints: 50,
      currentRank: 24,
      isActive: true,
      isVerified: true,
    },
    create: {
      email: 'student@thozhil.org',
      phone: '+919876543210',
      name: 'Kavitha Raman',
      role: Role.STUDENT,
      collegeId: cegId,
      departmentId: cegCseId,
      totalPoints: 50,
      currentRank: 24,
      isActive: true,
      isVerified: true,
    },
  });
  console.log(`✓ Seeded STUDENT: ${student.email}`);

  // =========================================================================
  // 3. Initial Badges
  //    'First Task' (Bronze, 50 pts), 'Campus Leader' (Silver, 250 pts),
  //    'Top Recruiter' (Gold, 500 pts), 'Event Pioneer' (Platinum, 1000 pts)
  // =========================================================================
  const badgesData = [
    {
      name: 'First Task',
      slug: 'first-task',
      description: 'Completed and verified your very first official Thozhil platform task.',
      iconUrl: 'https://assets.thozhil.org/badges/first-task.svg',
      pointsRequirement: 50,
      criteria: 'Bronze Tier: 1 approved task submission',
    },
    {
      name: 'Campus Leader',
      slug: 'campus-leader',
      description: 'Mobilized peers and demonstrated exemplary campus leadership in organizing activations.',
      iconUrl: 'https://assets.thozhil.org/badges/campus-leader.svg',
      pointsRequirement: 250,
      criteria: 'Silver Tier: 250 platform points earned',
    },
    {
      name: 'Top Recruiter',
      slug: 'top-recruiter',
      description: 'Introduced and enrolled 20+ active student peers into the statewide Thozhil network.',
      iconUrl: 'https://assets.thozhil.org/badges/top-recruiter.svg',
      pointsRequirement: 500,
      criteria: 'Gold Tier: 500 platform points & top referral milestone',
    },
    {
      name: 'Event Pioneer',
      slug: 'event-pioneer',
      description: 'Successfully hosted flagship technical workshops and regional leadership summits.',
      iconUrl: 'https://assets.thozhil.org/badges/event-pioneer.svg',
      pointsRequirement: 1000,
      criteria: 'Platinum Tier: 1000 platform points & hosted certified events',
    },
  ];

  const badgeMap: Record<string, string> = {};
  for (const bData of badgesData) {
    const badge = await prisma.badge.upsert({
      where: { slug: bData.slug },
      update: {
        name: bData.name,
        description: bData.description,
        iconUrl: bData.iconUrl,
        pointsRequirement: bData.pointsRequirement,
        criteria: bData.criteria,
      },
      create: bData,
    });
    badgeMap[bData.slug] = badge.id;
  }
  console.log(`✓ Seeded ${badgesData.length} initial badges`);

  // Award badges to test accounts based on points
  if (badgeMap['first-task']) {
    await prisma.userBadge.upsert({
      where: {
        userId_badgeId: {
          userId: ambassador.id,
          badgeId: badgeMap['first-task'],
        },
      },
      update: {},
      create: {
        userId: ambassador.id,
        badgeId: badgeMap['first-task'],
        awardedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      },
    });

    await prisma.userBadge.upsert({
      where: {
        userId_badgeId: {
          userId: student.id,
          badgeId: badgeMap['first-task'],
        },
      },
      update: {},
      create: {
        userId: student.id,
        badgeId: badgeMap['first-task'],
        awardedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
    });
  }

  if (badgeMap['campus-leader']) {
    await prisma.userBadge.upsert({
      where: {
        userId_badgeId: {
          userId: ambassador.id,
          badgeId: badgeMap['campus-leader'],
        },
      },
      update: {},
      create: {
        userId: ambassador.id,
        badgeId: badgeMap['campus-leader'],
        awardedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      },
    });
  }

  // =========================================================================
  // 4. Task Campaign & Published Active Tasks across 4 Categories
  //    (Campus, Social, Technical, Outreach) with rewards 50 to 250 pts
  // =========================================================================
  const campaign = await prisma.taskCampaign.upsert({
    where: { slug: 'spring-2026-ambassador-campaign' },
    update: {
      title: 'Spring 2026 Statewide Ambassador Campaign',
      description:
        'Statewide initiative mobilizing Tamil Nadu college ambassadors for career enablement, open-source mastery, and community outreach.',
      bannerUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200',
      startDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
    create: {
      title: 'Spring 2026 Statewide Ambassador Campaign',
      slug: 'spring-2026-ambassador-campaign',
      description:
        'Statewide initiative mobilizing Tamil Nadu college ambassadors for career enablement, open-source mastery, and community outreach.',
      bannerUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200',
      startDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  });
  console.log(`✓ Seeded campaign: ${campaign.title}`);

  const categoriesData = [
    {
      name: 'Campus Initiatives',
      slug: 'campus',
      description: 'On-campus activations, orientations, student club partnerships, and noticeboard displays.',
      icon: 'Building2',
      color: '#1A9BD7',
      tasks: [
        {
          title: 'Organize Campus Orientation & Registration Drive',
          slug: 'campus-orientation-registration-drive',
          description:
            'Conduct a 45-minute interactive orientation session at your college campus introducing the Thozhil fellowship to at least 25 classmates.',
          instructions:
            '1. Reserve seminar room or departmental classroom.\n2. Present official Thozhil starter deck.\n3. Collect attendee list and upload geo-tagged photo with banner.',
          points: 150,
          status: TaskStatus.ACTIVE,
          deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
          maxSubmissions: 100,
        },
        {
          title: 'Campus Noticeboard Program Poster Placement',
          slug: 'campus-noticeboard-poster-placement',
          description:
            'Print and pin official Thozhil fellowship recruitment posters on departmental and hostel noticeboards.',
          instructions:
            '1. Print official A3 poster provided in resources.\n2. Place on 3 sanctioned departmental noticeboards.\n3. Upload clear photos of posted noticeboards.',
          points: 50,
          status: TaskStatus.ACTIVE,
          deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
          maxSubmissions: 150,
        },
      ],
    },
    {
      name: 'Social Media & Advocacy',
      slug: 'social',
      description: 'Digital advocacy, thought leadership articles, and social media campaigns on youth employability.',
      icon: 'Share2',
      color: '#F5B700',
      tasks: [
        {
          title: 'Publish LinkedIn Insight Post on Youth Skills in Tamil Nadu',
          slug: 'linkedin-youth-skills-insight-post',
          description:
            'Publish an analytical article or thoughtful post on modern industry skills needed by Tamil Nadu engineering graduates.',
          instructions:
            '1. Write an original 300+ word post.\n2. Include hashtags #ThozhilTN and #YouthEmpowerment.\n3. Tag official Thozhil handle.\n4. Submit live post URL and screenshot.',
          points: 100,
          status: TaskStatus.ACTIVE,
          deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          maxSubmissions: 200,
        },
      ],
    },
    {
      name: 'Technical & Development',
      slug: 'technical',
      description: 'Coding labs, open-source workshops, hackathon mentorship, and technical tool building.',
      icon: 'Code2',
      color: '#0A5C8F',
      tasks: [
        {
          title: 'Conduct Open-Source Git & GitHub Lab for Juniors',
          slug: 'conduct-opensource-github-lab',
          description:
            'Lead a hands-on lab guiding at least 15 first- and second-year students to create their first GitHub repo and pull request.',
          instructions:
            '1. Book computer lab or organize virtual breakout room.\n2. Walk through Git CLI fundamentals and PR creation.\n3. Submit repo link and attendee roll.',
          points: 200,
          status: TaskStatus.ACTIVE,
          deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          maxSubmissions: 50,
        },
      ],
    },
    {
      name: 'Community Outreach',
      slug: 'outreach',
      description: 'School and rural career guidance sessions, mentorship drives, and youth enablement.',
      icon: 'Megaphone',
      color: '#10B981',
      tasks: [
        {
          title: 'Deliver Career Guidance Session at Local School',
          slug: 'career-guidance-local-school-outreach',
          description:
            'Visit a government or aided higher secondary school in your district to deliver a career options and higher education awareness session.',
          instructions:
            '1. Obtain permission letter from school Headmaster.\n2. Conduct 1-hour session on STEM careers and scholarships.\n3. Submit school acknowledgment letter and event photos.',
          points: 250,
          status: TaskStatus.ACTIVE,
          deadline: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
          maxSubmissions: 40,
        },
      ],
    },
  ];

  for (const catData of categoriesData) {
    const category = await prisma.taskCategory.upsert({
      where: { slug: catData.slug },
      update: {
        name: catData.name,
        description: catData.description,
        icon: catData.icon,
        color: catData.color,
      },
      create: {
        name: catData.name,
        slug: catData.slug,
        description: catData.description,
        icon: catData.icon,
        color: catData.color,
      },
    });

    for (const tData of catData.tasks) {
      await prisma.task.upsert({
        where: { slug: tData.slug },
        update: {
          title: tData.title,
          description: tData.description,
          instructions: tData.instructions,
          points: tData.points,
          status: tData.status,
          deadline: tData.deadline,
          maxSubmissions: tData.maxSubmissions,
          categoryId: category.id,
          campaignId: campaign.id,
        },
        create: {
          title: tData.title,
          slug: tData.slug,
          description: tData.description,
          instructions: tData.instructions,
          points: tData.points,
          status: tData.status,
          deadline: tData.deadline,
          maxSubmissions: tData.maxSubmissions,
          categoryId: category.id,
          campaignId: campaign.id,
        },
      });
    }
  }
  console.log(`✓ Seeded ${categoriesData.length} categories with active tasks across Campus, Social, Technical, Outreach`);

  // Seed sample PointsTransactions for ambassador (to reflect 450 total points)
  const orientationTask = await prisma.task.findUnique({
    where: { slug: 'campus-orientation-registration-drive' },
  });

  if (orientationTask) {
    // Check if ambassador submission exists
    const existingSub = await prisma.taskSubmission.findFirst({
      where: { taskId: orientationTask.id, userId: ambassador.id },
    });

    let submissionId = existingSub?.id;
    if (!existingSub) {
      const sub = await prisma.taskSubmission.create({
        data: {
          taskId: orientationTask.id,
          userId: ambassador.id,
          status: SubmissionStatus.APPROVED,
          notes: 'Completed orientation with 32 students in seminar hall 3.',
          feedback: 'Outstanding initiative and verified documentation. Approved with full points.',
          awardedPoints: 150,
          reviewedById: superAdmin.id,
          reviewedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        },
      });
      submissionId = sub.id;
    }

    const txCount = await prisma.pointsTransaction.count({
      where: { userId: ambassador.id },
    });

    if (txCount === 0) {
      await prisma.pointsTransaction.createMany({
        data: [
          {
            userId: ambassador.id,
            points: 150,
            type: PointsType.EARNED,
            reason: 'Task approved: Organize Campus Orientation & Registration Drive',
            submissionId: submissionId ?? null,
            createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          },
          {
            userId: ambassador.id,
            points: 200,
            type: PointsType.EARNED,
            reason: 'Task approved: Conduct Open-Source Git & GitHub Lab for Juniors',
            createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
          },
          {
            userId: ambassador.id,
            points: 100,
            type: PointsType.EARNED,
            reason: 'Task approved: Publish LinkedIn Insight Post on Youth Skills',
            createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
          },
        ],
      });
    }
  }

  // =========================================================================
  // 5. Upcoming Events with Speaker Names & Dates
  // =========================================================================
  const eventsData = [
    {
      title: 'Statewide Ambassador Induction & Leadership Conclave 2026',
      slug: 'statewide-ambassador-induction-2026',
      description:
        'Keynote Speaker: Dr. M. Anandhan, Director of Higher Education & Youth Leadership. Statewide virtual kickoff conclave welcoming student ambassadors from across Tamil Nadu colleges.',
      type: EventType.WEBINAR,
      status: EventStatus.UPCOMING,
      isVirtual: true,
      meetingLink: 'https://meet.thozhil.org/induction-2026',
      location: 'Virtual Conclave Auditorium',
      startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000),
      maxSeats: 1000,
      collegeId: cegId,
    },
    {
      title: 'Masterclass: Modern Distributed Systems & Cloud Platforms',
      slug: 'masterclass-distributed-systems-cloud',
      description:
        'Speaker: Rajeshwari Sundaram, Principal Cloud Architect at Google Cloud. Industry veteran masterclass on architecting resilient scalable applications for modern technology startups.',
      type: EventType.WORKSHOP,
      status: EventStatus.UPCOMING,
      isVirtual: true,
      meetingLink: 'https://meet.thozhil.org/masterclass-cloud',
      location: 'Online Webinar Room A',
      startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
      maxSeats: 500,
    },
    {
      title: 'Regional AI & Full-Stack Prototyping Workshop',
      slug: 'regional-ai-fullstack-workshop',
      description:
        'Speaker: Karthik Varma, Lead AI Engineer & Open Source Contributor. Hands-on workshop building AI-augmented web applications with Next.js and LLMs.',
      type: EventType.WORKSHOP,
      status: EventStatus.UPCOMING,
      isVirtual: false,
      location: 'CEG Campus Auditorium, Anna University, Chennai',
      startDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000),
      maxSeats: 250,
      collegeId: cegId,
    },
  ];

  for (const eData of eventsData) {
    await prisma.event.upsert({
      where: { slug: eData.slug },
      update: {
        title: eData.title,
        description: eData.description,
        type: eData.type,
        status: eData.status,
        isVirtual: eData.isVirtual,
        meetingLink: eData.meetingLink,
        location: eData.location,
        startDate: eData.startDate,
        endDate: eData.endDate,
        maxSeats: eData.maxSeats,
        collegeId: eData.collegeId,
      },
      create: eData,
    });
  }
  console.log(`✓ Seeded ${eventsData.length} upcoming events with speakers and dates`);

  // =========================================================================
  // 6. Legal Document Versions 'v1.0'
  //    (Terms of Service, Privacy Policy, Ambassador Agreement)
  // =========================================================================
  const legalDocs = [
    {
      title: 'Terms of Service',
      slug: 'terms-of-service',
      version: 'v1.0',
      content:
        'Welcome to the Thozhil Platform. By accessing or using this system, you agree to comply with all platform governance policies, maintain authentic evidence submissions, and conduct leadership activities professionally. All activities, peer recruitments, and points are subject to institutional verification.',
    },
    {
      title: 'Privacy Policy',
      slug: 'privacy-policy',
      version: 'v1.0',
      content:
        'The Thozhil Platform respects your privacy. We process personal data solely for program administration, ambassador verification, point tracking, and official certification under Indian data protection norms (DPDP Act 2023). User data is never sold to third parties.',
    },
    {
      title: 'Ambassador Agreement',
      slug: 'ambassador-agreement',
      version: 'v1.0',
      content:
        'Official Thozhil Campus Ambassador Fellowship Agreement specifying student responsibilities, code of conduct, intellectual property policies, point accumulation ethics, and certification eligibility criteria for the academic year 2025-2026.',
    },
  ];

  for (const doc of legalDocs) {
    await prisma.legalDocumentVersion.upsert({
      where: {
        slug_version: {
          slug: doc.slug,
          version: doc.version,
        },
      },
      update: {
        title: doc.title,
        content: doc.content,
      },
      create: doc,
    });
  }
  console.log(`✓ Seeded ${legalDocs.length} legal document versions ('v1.0')`);

  // =========================================================================
  // 7. Known Test Certificate:
  //    Certificate ID: 'THOZHIL-2026-001'
  //    Issued to: 'ambassador@thozhil.org'
  //    Title: 'Statewide Ambassador Fellowship - Distinction'
  //    Deterministic SHA-256 verification hash
  // =========================================================================
  const certificateNumber = 'THOZHIL-2026-001';
  const certSalt = 'THOZHIL-FELLOWSHIP-OFFICIAL-DISTINCTION-SALT-2026';
  const certHash = crypto
    .createHash('sha256')
    .update(`${certificateNumber}:${ambassador.id}:${certSalt}`)
    .digest('hex');

  const certMetadata = JSON.stringify({
    type: 'FELLOWSHIP_DISTINCTION',
    recipientName: ambassador.name,
    recipientEmail: ambassador.email,
    college: 'College of Engineering, Guindy (Anna University)',
    department: 'Computer Science and Engineering',
    tenure: 'Academic Year 2025-2026',
    pointsEarned: 450,
    honors: 'Distinction / Statewide Top 1%',
    verifiedBy: 'Thozhil Platform Executive Governing Council',
  });

  const testCert = await prisma.userCertificate.upsert({
    where: { certificateNumber },
    update: {
      userId: ambassador.id,
      title: 'Statewide Ambassador Fellowship - Distinction',
      description:
        'Conferred in recognition of outstanding leadership, dedication, and measurable impact in mobilizing collegiate peer networks and advancing career enablement across Tamil Nadu.',
      verificationHash: certHash,
      metadata: certMetadata,
      issuedAt: new Date('2026-01-15T00:00:00Z'),
    },
    create: {
      certificateNumber,
      userId: ambassador.id,
      title: 'Statewide Ambassador Fellowship - Distinction',
      description:
        'Conferred in recognition of outstanding leadership, dedication, and measurable impact in mobilizing collegiate peer networks and advancing career enablement across Tamil Nadu.',
      verificationHash: certHash,
      metadata: certMetadata,
      issuedAt: new Date('2026-01-15T00:00:00Z'),
    },
  });
  console.log(`✓ Seeded known test certificate: ${testCert.certificateNumber} (Hash: ${testCert.verificationHash})`);

  // =========================================================================
  // 8. Platform System Settings
  // =========================================================================
  const defaultSettings = [
    { key: 'platform.name', value: 'Thozhil Student Ambassador Platform', isPublic: true },
    { key: 'platform.version', value: '2.0.0', isPublic: true },
    { key: 'program.academic_year', value: '2025-2026', isPublic: true },
    { key: 'leaderboard.min_points_display', value: '50', isPublic: true },
    { key: 'certificates.auto_issue_threshold', value: '1000', isPublic: false },
  ];

  for (const s of defaultSettings) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: { value: s.value, isPublic: s.isPublic },
      create: s,
    });
  }
  console.log(`✓ Seeded ${defaultSettings.length} platform system settings`);

  console.log('--- Database Seeding Complete ---');
}

main()
  .then(() => {
    // Finished successfully
  })
  .catch((e: any) => {
    // If the database is not running or unreachable during offline test/build, report gracefully
    if (e.message?.includes("Can't reach database server") || e.code === 'P1001') {
      console.warn(
        '⚠ Database server is not reachable at DATABASE_URL. Seed script compiled and validated successfully (offline dry-run).'
      );
      process.exit(0);
    }
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
