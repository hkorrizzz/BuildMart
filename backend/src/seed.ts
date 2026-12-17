import AppDataSource from './data-source';
import { Product } from './entities/product.entity';
import { User } from './entities/user.entity';
import { PromoCode } from './entities/promo-code.entity';
import * as bcrypt from 'bcrypt';

async function seed() {
  await AppDataSource.initialize();
  console.log('Database connected');

  const userRepo = AppDataSource.getRepository(User);
  const productRepo = AppDataSource.getRepository(Product);
  const promoRepo = AppDataSource.getRepository(PromoCode);

  const adminEmail = 'admin@buildmart.com';
  const existingAdmin = await userRepo.findOneBy({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('admin123', 10);
    const admin = userRepo.create({ email: adminEmail, password_hash: passwordHash, role: 'admin' });
    await userRepo.save(admin);
    console.log('Admin created: admin@buildmart.com / admin123');
  }

  const existingPromo = await promoRepo.findOneBy({ code: 'SAVE10' });
  if (!existingPromo) {
    await promoRepo.save(promoRepo.create({ code: 'SAVE10', discount_percentage: 10, is_active: true }));
    console.log('PromoCode created: SAVE10');
  }

  const products = [
    {
      title: 'Exterior Paint Set',
      description: 'Professional-grade exterior paint set designed to withstand harsh weather conditions. This premium paint offers excellent coverage, durability, and color retention. Perfect for residential and commercial exterior surfaces.',
      price: 45.99,
      rating: 3.5,
      category: 'Paint & Coatings',
      specifications: [
        { label: 'Volume', value: '5 gallons total' },
        { label: 'Type', value: '100% Acrylic Latex' },
        { label: 'Coverage', value: '400 sq ft per gallon' },
        { label: 'Finish', value: 'Satin' },
        { label: 'Dry Time', value: '2-4 hours' },
        { label: 'Colors', value: 'Assorted neutral tones' },
      ],
      features: {
        'Quality Assured': 'Premium grade material',
        'Fast Delivery': '2-5 business days',
        'Warranty': '30-day guarantee',
      },
      images: [
        'https://images.unsplash.com/photo-1673297821205-e0575bbc2ab7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYWludCUyMGNhbnMlMjBjb25zdHJ1Y3Rpb24lMjBzdXBwbGllc3xlbnwxfHx8fDE3NzExODUyNzN8MA&ixlib=rb-4.1.0&q=80&w=1080',
        'https://images.unsplash.com/photo-1673297821205-e0575bbc2ab7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYWludCUyMGNhbnMlMjBjb25zdHJ1Y3Rpb24lMjBzdXBwbGllc3xlbnwxfHx8fDE3NzExODUyNzN8MA&ixlib=rb-4.1.0&q=80&w=1080',
        'https://images.unsplash.com/photo-1673297821205-e0575bbc2ab7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYWludCUyMGNhbnMlMjBjb25zdHJ1Y3Rpb24lMjBzdXBwbGllc3xlbnwxfHx8fDE3NzExODUyNzN8MA&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      stock_quantity: 100,
      related_product_ids: [],
    },
    {
      title: 'Plywood Sheets',
      description: 'Versatile construction-grade plywood sheets suitable for a wide range of applications. These sheets are engineered for strength and dimensional stability, perfect for subfloors, roofing, walls, and general construction.',
      price: 52.99,
      rating: 4.5,
      category: 'Wood & Lumber',
      specifications: [
        { label: 'Dimensions', value: "4' x 8'" },
        { label: 'Thickness', value: '3/4 inch' },
        { label: 'Grade', value: 'CDX' },
        { label: 'Plies', value: '7-ply construction' },
        { label: 'Exposure', value: 'Exterior grade' },
        { label: 'Veneer', value: 'Softwood' },
      ],
      features: {
        'Quality Assured': 'Premium grade material',
        'Fast Delivery': '2-5 business days',
        'Warranty': '30-day guarantee',
      },
      images: [
        'https://images.unsplash.com/photo-1704167674713-649193461719?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwbHl3b29kJTIwc2hlZXRzJTIwY29uc3RydWN0aW9uJTIwbWF0ZXJpYWx8ZW58MXx8fHwxNzcxMDczNjEzfDA&ixlib=rb-4.1.0&q=80&w=1080',
        'https://images.unsplash.com/photo-1704167674713-649193461719?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwbHl3b29kJTIwc2hlZXRzJTIwY29uc3RydWN0aW9uJTIwbWF0ZXJpYWx8ZW58MXx8fHwxNzcxMDczNjEzfDA&ixlib=rb-4.1.0&q=80&w=1080',
        'https://images.unsplash.com/photo-1704167674713-649193461719?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwbHl3b29kJTIwc2hlZXRzJTIwY29uc3RydWN0aW9uJTIwbWF0ZXJpYWx8ZW58MXx8fHwxNzcxMDczNjEzfDA&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      stock_quantity: 50,
      related_product_ids: [4],
    },
    {
      title: 'Premium Cement Bags',
      description: 'High-quality Portland cement bags designed for heavy-duty construction projects. Our premium cement offers exceptional strength, durability, and workability. Ideal for foundations, structural work, and general concrete applications. Each bag contains precisely measured and tested cement that meets international quality standards.',
      price: 24.99,
      rating: 5.0,
      category: 'Cement & Concrete',
      specifications: [
        { label: 'Weight', value: '50 lbs per bag' },
        { label: 'Type', value: 'Portland Cement Type I/II' },
        { label: 'Compressive Strength', value: '3500 PSI at 28 days' },
        { label: 'Setting Time', value: '2-4 hours initial set' },
        { label: 'Coverage', value: 'Approximately 0.45 cubic feet' },
        { label: 'Storage Life', value: '6 months in sealed bag' },
      ],
      features: {
        'Quality Assured': 'Premium grade material',
        'Fast Delivery': '2-5 business days',
        'Warranty': '30-day guarantee',
      },
      images: [
        'https://images.unsplash.com/photo-1718117075248-3d3c3cd65264?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb25zdHJ1Y3Rpb24lMjBjZW1lbnQlMjBiYWdzJTIwd2FyZWhvdXNlfGVufDF8fHx8MTc3MTE4NDE1OHww&ixlib=rb-4.1.0&q=80&w=1080',
        'https://images.unsplash.com/photo-1718117075248-3d3c3cd65264?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb25zdHJ1Y3Rpb24lMjBjZW1lbnQlMjBiYWdzJTIwd2FyZWhvdXNlfGVufDF8fHx8MTc3MTE4NDE1OHww&ixlib=rb-4.1.0&q=80&w=1080',
        'https://images.unsplash.com/photo-1718117075248-3d3c3cd65264?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb25zdHJ1Y3Rpb24lMjBjZW1lbnQlMjBiYWdzJTIwd2FyZWhvdXNlfGVufDF8fHx8MTc3MTE4NDE1OHww&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      stock_quantity: 200,
      related_product_ids: [],
    },
    {
      title: 'Premium Lumber Planks',
      description: 'Premium kiln-dried lumber planks perfect for all your woodworking and construction needs. These high-grade wooden planks are carefully selected for strength and appearance. Suitable for framing, decking, furniture making, and various carpentry projects.',
      price: 89.99,
      rating: 4.5,
      category: 'Wood & Lumber',
      specifications: [
        { label: 'Dimensions', value: '2" x 6" x 8\'' },
        { label: 'Wood Type', value: 'Douglas Fir' },
        { label: 'Grade', value: 'Premium Select' },
        { label: 'Moisture Content', value: '15% kiln-dried' },
        { label: 'Treatment', value: 'Pressure-treated option available' },
        { label: 'Quantity Sold', value: 'Sold individually' },
      ],
      features: {
        'Quality Assured': 'Premium grade material',
        'Fast Delivery': '2-5 business days',
        'Warranty': '30-day guarantee',
      },
      images: [
        'https://images.unsplash.com/photo-1764025390519-1ccc15d719a8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidWlsZGluZyUyMG1hdGVyaWFscyUyMHdvb2QlMjBsdW1iZXIlMjBwbGFua3N8ZW58MXx8fHwxNzcxMTg1MjcyfDA&ixlib=rb-4.1.0&q=80&w=1080',
        'https://images.unsplash.com/photo-1764025390519-1ccc15d719a8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidWlsZGluZyUyMG1hdGVyaWFscyUyMHdvb2QlMjBsdW1iZXIlMjBwbGFua3N8ZW58MXx8fHwxNzcxMTg1MjcyfDA&ixlib=rb-4.1.0&q=80&w=1080',
        'https://images.unsplash.com/photo-1764025390519-1ccc15d719a8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidWlsZGluZyUyMG1hdGVyaWFscyUyMHdvb2QlMjBsdW1iZXIlMjBwbGFua3N8ZW58MXx8fHwxNzcxMTg1MjcyfDA&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      stock_quantity: 30,
      related_product_ids: [2],
    },
    {
      title: 'Red Clay Bricks',
      description: 'Traditional red clay bricks manufactured to the highest standards. These durable bricks are perfect for walls, patios, pathways, and architectural features. Fire-hardened for exceptional strength and weather resistance.',
      price: 0.89,
      rating: 4.0,
      category: 'Bricks & Blocks',
      specifications: [
        { label: 'Dimensions', value: '8" x 4" x 2.25"' },
        { label: 'Material', value: 'Fire-hardened clay' },
        { label: 'Compressive Strength', value: '3000+ PSI' },
        { label: 'Water Absorption', value: 'Less than 8%' },
        { label: 'Color', value: 'Classic red' },
        { label: 'Weight', value: '4.5 lbs per brick' },
      ],
      features: {
        'Quality Assured': 'Premium grade material',
        'Fast Delivery': '2-5 business days',
        'Warranty': '30-day guarantee',
      },
      images: [
        'https://images.unsplash.com/photo-1761358270922-5a4df4ab9782?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb25zdHJ1Y3Rpb24lMjBicmlja3MlMjByZWQlMjBzdGFja3xlbnwxfHx8fDE3NzExODUyNzJ8MA&ixlib=rb-4.1.0&q=80&w=1080',
        'https://images.unsplash.com/photo-1761358270922-5a4df4ab9782?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb25zdHJ1Y3Rpb24lMjBicmlja3MlMjByZWQlMjBzdGFja3xlbnwxfHx8fDE3NzExODUyNzJ8MA&ixlib=rb-4.1.0&q=80&w=1080',
        'https://images.unsplash.com/photo-1761358270922-5a4df4ab9782?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb25zdHJ1Y3Rpb24lMjBicmlja3MlMjByZWQlMjBzdGFja3xlbnwxfHx8fDE3NzExODUyNzJ8MA&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      stock_quantity: 1000,
      related_product_ids: [],
    },
    {
      title: 'Steel I-Beams',
      description: 'Heavy-duty structural steel I-beams engineered for maximum load-bearing capacity. These professional-grade beams are essential for large construction projects, building frames, and structural support applications.',
      price: 349.99,
      rating: 5.0,
      category: 'Steel & Metal',
      specifications: [
        { label: 'Length', value: '20 feet' },
        { label: 'Profile', value: 'W10x49' },
        { label: 'Material', value: 'ASTM A992 Grade 50 Steel' },
        { label: 'Weight', value: '980 lbs' },
        { label: 'Yield Strength', value: '50 ksi' },
        { label: 'Finish', value: 'Mill finish' },
      ],
      features: {
        'Quality Assured': 'Premium grade material',
        'Fast Delivery': '2-5 business days',
        'Warranty': '30-day guarantee',
      },
      images: [
        'https://images.unsplash.com/photo-1707236527163-bd3478178466?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdGVlbCUyMGJlYW1zJTIwY29uc3RydWN0aW9uJTIwbWV0YWx8ZW58MXx8fHwxNzcxMTg1MjcyfDA&ixlib=rb-4.1.0&q=80&w=1080',
        'https://images.unsplash.com/photo-1707236527163-bd3478178466?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdGVlbCUyMGJlYW1zJTIwY29uc3RydWN0aW9uJTIwbWV0YWx8ZW58MXx8fHwxNzcxMTg1MjcyfDA&ixlib=rb-4.1.0&q=80&w=1080',
        'https://images.unsplash.com/photo-1707236527163-bd3478178466?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdGVlbCUyMGJlYW1zJTIwY29uc3RydWN0aW9uJTIwbWV0YWx8ZW58MXx8fHwxNzcxMTg1MjcyfDA&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      stock_quantity: 15,
      related_product_ids: [],
    },
  ];

  for (const product of products) {
    const existing = await productRepo.findOneBy({ title: product.title });
    if (!existing) {
      await productRepo.save(productRepo.create(product));
      console.log('Added product: ' + product.title);
    } else {
      Object.assign(existing, product);
      await productRepo.save(existing);
      console.log('Updated product: ' + product.title);
    }
  }

  console.log('Seed completed');
  process.exit(0);
}

seed().catch((error) => {
  console.error('Seed failed', error);
  process.exit(1);
});