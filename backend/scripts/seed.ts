import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  try {
    // Create sample ESG categories
    console.log('📊 Creating ESG categories...');
    
    const environmentalCategory = await prisma.esgCategory.create({
      data: {
        name: 'Environmental',
        description: 'Environmental sustainability metrics and indicators',
        framework: 'GRI',
        sortOrder: 1,
      },
    });

    const socialCategory = await prisma.esgCategory.create({
      data: {
        name: 'Social',
        description: 'Social responsibility and stakeholder metrics',
        framework: 'GRI',
        sortOrder: 2,
      },
    });

    const governanceCategory = await prisma.esgCategory.create({
      data: {
        name: 'Governance',
        description: 'Corporate governance and ethical business practices',
        framework: 'GRI',
        sortOrder: 3,
      },
    });

    // Create subcategories for Environmental
    const emissionsCategory = await prisma.esgCategory.create({
      data: {
        name: 'Greenhouse Gas Emissions',
        description: 'Carbon footprint and emissions tracking',
        framework: 'GRI',
        parentId: environmentalCategory.id,
        sortOrder: 1,
      },
    });

    const energyCategory = await prisma.esgCategory.create({
      data: {
        name: 'Energy Management',
        description: 'Energy consumption and efficiency metrics',
        framework: 'GRI',
        parentId: environmentalCategory.id,
        sortOrder: 2,
      },
    });

    const waterCategory = await prisma.esgCategory.create({
      data: {
        name: 'Water Management',
        description: 'Water consumption and conservation metrics',
        framework: 'GRI',
        parentId: environmentalCategory.id,
        sortOrder: 3,
      },
    });

    // Create subcategories for Social
    const employeeCategory = await prisma.esgCategory.create({
      data: {
        name: 'Employee Well-being',
        description: 'Workplace health, safety, and development',
        framework: 'GRI',
        parentId: socialCategory.id,
        sortOrder: 1,
      },
    });

    const communityCategory = await prisma.esgCategory.create({
      data: {
        name: 'Community Engagement',
        description: 'Local community impact and investment',
        framework: 'GRI',
        parentId: socialCategory.id,
        sortOrder: 2,
      },
    });

    // Create subcategories for Governance
    const ethicsCategory = await prisma.esgCategory.create({
      data: {
        name: 'Ethics & Compliance',
        description: 'Business ethics and regulatory compliance',
        framework: 'GRI',
        parentId: governanceCategory.id,
        sortOrder: 1,
      },
    });

    const riskCategory = await prisma.esgCategory.create({
      data: {
        name: 'Risk Management',
        description: 'ESG risk identification and mitigation',
        framework: 'GRI',
        parentId: governanceCategory.id,
        sortOrder: 2,
      },
    });

    console.log('✅ ESG categories created successfully');

    // Create sample ESG metrics
    console.log('📈 Creating ESG metrics...');

    // Environmental metrics
    await prisma.esgMetric.create({
      data: {
        categoryId: emissionsCategory.id,
        name: 'Scope 1 GHG Emissions',
        description: 'Direct greenhouse gas emissions from owned or controlled sources',
        unit: 'tCO2e',
        dataType: 'numeric',
        isRequired: true,
        calculationMethod: 'Sum of all direct emissions from combustion, process, and fugitive sources',
      },
    });

    await prisma.esgMetric.create({
      data: {
        categoryId: emissionsCategory.id,
        name: 'Scope 2 GHG Emissions',
        description: 'Indirect greenhouse gas emissions from purchased energy',
        unit: 'tCO2e',
        dataType: 'numeric',
        isRequired: true,
        calculationMethod: 'Sum of emissions from purchased electricity, heat, and steam',
      },
    });

    await prisma.esgMetric.create({
      data: {
        categoryId: energyCategory.id,
        name: 'Total Energy Consumption',
        description: 'Total energy consumed from all sources',
        unit: 'MWh',
        dataType: 'numeric',
        isRequired: true,
        calculationMethod: 'Sum of electricity, natural gas, diesel, and other fuel consumption',
      },
    });

    await prisma.esgMetric.create({
      data: {
        categoryId: energyCategory.id,
        name: 'Renewable Energy Percentage',
        description: 'Percentage of energy from renewable sources',
        unit: '%',
        dataType: 'percentage',
        isRequired: false,
        calculationMethod: 'Renewable energy consumption / Total energy consumption × 100',
      },
    });

    await prisma.esgMetric.create({
      data: {
        categoryId: waterCategory.id,
        name: 'Total Water Withdrawal',
        description: 'Total volume of water withdrawn from all sources',
        unit: 'm³',
        dataType: 'numeric',
        isRequired: true,
        calculationMethod: 'Sum of water withdrawn from surface water, groundwater, and municipal supplies',
      },
    });

    // Social metrics
    await prisma.esgMetric.create({
      data: {
        categoryId: employeeCategory.id,
        name: 'Employee Training Hours',
        description: 'Total training hours provided to employees',
        unit: 'hours',
        dataType: 'numeric',
        isRequired: false,
        calculationMethod: 'Sum of all training hours across all employees',
      },
    });

    await prisma.esgMetric.create({
      data: {
        categoryId: employeeCategory.id,
        name: 'Workplace Safety Incidents',
        description: 'Number of workplace safety incidents',
        unit: 'count',
        dataType: 'numeric',
        isRequired: true,
        calculationMethod: 'Total count of reportable safety incidents',
      },
    });

    await prisma.esgMetric.create({
      data: {
        categoryId: communityCategory.id,
        name: 'Community Investment',
        description: 'Total investment in community development programs',
        unit: 'USD',
        dataType: 'numeric',
        isRequired: false,
        calculationMethod: 'Sum of financial contributions to community programs and initiatives',
      },
    });

    // Governance metrics
    await prisma.esgMetric.create({
      data: {
        categoryId: ethicsCategory.id,
        name: 'Ethics Violations',
        description: 'Number of reported ethics violations',
        unit: 'count',
        dataType: 'numeric',
        isRequired: true,
        calculationMethod: 'Total count of reported and confirmed ethics violations',
      },
    });

    await prisma.esgMetric.create({
      data: {
        categoryId: riskCategory.id,
        name: 'ESG Risk Assessments',
        description: 'Number of ESG risk assessments conducted',
        unit: 'count',
        dataType: 'numeric',
        isRequired: false,
        calculationMethod: 'Total count of ESG risk assessments completed in the reporting period',
      },
    });

    console.log('✅ ESG metrics created successfully');

    // Create sample organization
    console.log('🏢 Creating sample organization...');
    
    const sampleOrg = await prisma.organization.create({
      data: {
        name: 'Sample Corporation',
        industry: 'Technology',
        size: 'Large',
        country: 'United States',
      },
    });

    console.log('✅ Sample organization created successfully');

    // Create sample user
    console.log('👤 Creating sample user...');
    
    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.hash('Password123!', 12);
    
    const sampleUser = await prisma.user.create({
      data: {
        email: 'admin@samplecorp.com',
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
        orgId: sampleOrg.id,
        permissions: {
          canManageUsers: true,
          canManageData: true,
          canGenerateReports: true,
          canManageSettings: true,
          canViewAnalytics: true,
          canExportData: true,
        },
      },
    });

    console.log('✅ Sample user created successfully');
    console.log(`   Email: ${sampleUser.email}`);
    console.log(`   Password: Password123!`);

    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📋 Summary:');
    console.log(`   - ${await prisma.esgCategory.count()} ESG categories created`);
    console.log(`   - ${await prisma.esgMetric.count()} ESG metrics created`);
    console.log(`   - ${await prisma.organization.count()} organization created`);
    console.log(`   - ${await prisma.user.count()} user created`);

  } catch (error) {
    console.error('❌ Error during seeding:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  });
