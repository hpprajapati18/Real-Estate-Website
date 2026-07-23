import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from './config/db.js';
import Inquiry from './models/Inquiry.js';
import Property from './models/Property.js';
import User from './models/User.js';

const images = {
  villa: [
    'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1400&q=85',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85',
    'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1400&q=85',
  ],
  apartment: [
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=85',
    'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1400&q=85',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1400&q=85',
  ],
  house: [
    'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1400&q=85',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85',
    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=85',
  ],
  commercial: [
    'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=85',
    'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1400&q=85',
  ],
  plot: [
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=85',
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1400&q=85',
  ],
};

const imageObjects = (type, title) => images[type].map((url) => ({ url, alt: title }));

const seed = async () => {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing from server/.env');
  await connectDatabase();

  await Promise.all([Inquiry.deleteMany({}), Property.deleteMany({}), User.deleteMany({})]);

  const agent = await User.create({
    name: 'Aarav Mehta',
    email: 'agent@havenestate.com',
    password: 'Agent@123',
    phone: '+91 98765 43210',
    role: 'agent',
    bio: 'RERA-aware property consultant helping families find well-verified homes across Gujarat.',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
  });

  const secondAgent = await User.create({
    name: 'Diya Shah',
    email: 'diya@havenestate.com',
    password: 'Agent@123',
    phone: '+91 98250 11223',
    role: 'agent',
    bio: 'Residential and commercial property specialist with a focus on transparent transactions.',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
  });

  const buyer = await User.create({
    name: 'Demo Buyer',
    email: 'buyer@havenestate.com',
    password: 'Buyer@123',
    phone: '+91 90000 00000',
    role: 'buyer',
  });

  const propertyData = [
    {
      title: 'Skyline Serenity Villa',
      description:
        'A sunlit contemporary villa in a peaceful gated community with a private garden, double-height living room, premium kitchen, and generous entertainment spaces. Close to international schools, hospitals, and the SG Highway business corridor.',
      price: 27500000,
      listingType: 'sale',
      propertyType: 'villa',
      location: {
        address: 'Shilaj Circle, Thaltej',
        city: 'Ahmedabad',
        state: 'Gujarat',
        postalCode: '380059',
        coordinates: [72.4634, 23.0593],
      },
      bedrooms: 4,
      bathrooms: 4,
      area: 3850,
      furnished: 'semi-furnished',
      possessionStatus: 'ready-to-move',
      amenities: ['Private garden', 'Clubhouse', 'Security', 'Covered parking', 'Solar power'],
      nearbyPlaces: ['Zydus Hospital – 12 min', 'SG Highway – 8 min', 'International school – 6 min'],
      images: imageObjects('villa', 'Skyline Serenity Villa'),
      featured: true,
      agent: agent._id,
      views: 286,
    },
    {
      title: 'Riverfront Luxe Apartment',
      description:
        'An elegant high-floor apartment with panoramic Sabarmati views, floor-to-ceiling windows, contemporary interiors, and access to a full-service residents club. A rare central Ahmedabad home with excellent connectivity.',
      price: 18500000,
      listingType: 'sale',
      propertyType: 'apartment',
      location: {
        address: 'Riverfront Road, Usmanpura',
        city: 'Ahmedabad',
        state: 'Gujarat',
        postalCode: '380013',
        coordinates: [72.5715, 23.0456],
      },
      bedrooms: 3,
      bathrooms: 3,
      area: 2280,
      furnished: 'furnished',
      possessionStatus: 'ready-to-move',
      amenities: ['River view', 'Infinity pool', 'Gym', 'Concierge', 'EV charging'],
      nearbyPlaces: ['Riverfront Park – 2 min', 'Metro station – 7 min', 'Hospital – 10 min'],
      images: imageObjects('apartment', 'Riverfront Luxe Apartment'),
      featured: true,
      agent: secondAgent._id,
      views: 351,
    },
    {
      title: 'Palm Grove Family Home',
      description:
        'A comfortable independent home designed for family life, offering airy rooms, a landscaped terrace, dedicated study, and plenty of storage. Located in a mature neighbourhood with daily conveniences nearby.',
      price: 14500000,
      listingType: 'sale',
      propertyType: 'house',
      location: {
        address: 'Vasna-Bhayli Road',
        city: 'Vadodara',
        state: 'Gujarat',
        postalCode: '390007',
        coordinates: [73.1377, 22.3124],
      },
      bedrooms: 4,
      bathrooms: 3,
      area: 2900,
      furnished: 'semi-furnished',
      possessionStatus: 'ready-to-move',
      amenities: ['Terrace garden', 'Study room', 'Two-car parking', 'Security'],
      nearbyPlaces: ['School – 5 min', 'Mall – 12 min', 'Railway station – 20 min'],
      images: imageObjects('house', 'Palm Grove Family Home'),
      featured: true,
      agent: agent._id,
      views: 174,
    },
    {
      title: 'Canal View Urban Residence',
      description:
        'A thoughtfully planned three-bedroom residence with an open kitchen, balcony views, smart-home provisions, and a landscaped common podium. Ideal for professionals seeking a modern home close to business districts.',
      price: 42000,
      listingType: 'rent',
      propertyType: 'apartment',
      location: {
        address: 'Canal Road, Vesu',
        city: 'Surat',
        state: 'Gujarat',
        postalCode: '395007',
        coordinates: [72.7699, 21.1458],
      },
      bedrooms: 3,
      bathrooms: 2,
      area: 1780,
      furnished: 'furnished',
      possessionStatus: 'ready-to-move',
      amenities: ['Gym', 'Kids play area', 'Power backup', 'Visitor parking'],
      nearbyPlaces: ['VR Mall – 9 min', 'Airport – 18 min', 'School – 8 min'],
      images: imageObjects('apartment', 'Canal View Urban Residence'),
      featured: false,
      agent: secondAgent._id,
      views: 119,
    },
    {
      title: 'The Atrium Business Suites',
      description:
        'Premium plug-and-play office suites in a landmark commercial development featuring efficient floor plates, high-speed lifts, meeting facilities, and strong visibility from a major business road.',
      price: 9800000,
      listingType: 'sale',
      propertyType: 'commercial',
      location: {
        address: 'Sindhu Bhavan Road',
        city: 'Ahmedabad',
        state: 'Gujarat',
        postalCode: '380054',
        coordinates: [72.4983, 23.0406],
      },
      bedrooms: 0,
      bathrooms: 2,
      area: 1450,
      furnished: 'furnished',
      possessionStatus: 'ready-to-move',
      amenities: ['Reception lobby', 'Conference room', 'High-speed lifts', 'CCTV', 'Cafeteria'],
      nearbyPlaces: ['SG Highway – 4 min', 'Hotel district – 6 min', 'Airport – 30 min'],
      images: imageObjects('commercial', 'The Atrium Business Suites'),
      featured: true,
      agent: agent._id,
      views: 208,
    },
    {
      title: 'Greenfield Residential Plot',
      description:
        'A clear-title residential plot inside a planned gated community with paved internal roads, underground utilities, green spaces, and convenient access to the developing Gandhinagar growth corridor.',
      price: 7200000,
      listingType: 'sale',
      propertyType: 'plot',
      location: {
        address: 'Gift City Link Road',
        city: 'Gandhinagar',
        state: 'Gujarat',
        postalCode: '382355',
        coordinates: [72.6672, 23.1701],
      },
      bedrooms: 0,
      bathrooms: 0,
      area: 2400,
      furnished: 'unfurnished',
      possessionStatus: 'ready-to-move',
      amenities: ['Gated community', 'Internal roads', 'Garden', 'Water connection'],
      nearbyPlaces: ['GIFT City – 15 min', 'Hospital – 12 min', 'School – 10 min'],
      images: imageObjects('plot', 'Greenfield Residential Plot'),
      featured: false,
      agent: secondAgent._id,
      views: 91,
    },
    {
      title: 'Courtyard Heritage Villa',
      description:
        'A warm, architecture-led villa inspired by traditional courtyard homes, paired with modern comfort. The residence includes a skylit central court, guest suite, media room, and quiet landscaped corners.',
      price: 32000000,
      listingType: 'sale',
      propertyType: 'villa',
      location: {
        address: 'Kalawad Road',
        city: 'Rajkot',
        state: 'Gujarat',
        postalCode: '360005',
        coordinates: [70.7617, 22.2791],
      },
      bedrooms: 5,
      bathrooms: 5,
      area: 5200,
      furnished: 'furnished',
      possessionStatus: 'ready-to-move',
      amenities: ['Courtyard', 'Home theatre', 'Library', 'Servant room', 'Three-car parking'],
      nearbyPlaces: ['University – 8 min', 'Airport – 20 min', 'Hospital – 9 min'],
      images: imageObjects('villa', 'Courtyard Heritage Villa'),
      featured: true,
      agent: agent._id,
      views: 244,
    },
    {
      title: 'Orchard Heights New Home',
      description:
        'A spacious new-construction apartment in a lifestyle community with flexible living spaces, energy-efficient systems, and extensive resident amenities. Scheduled possession with a well-established developer.',
      price: 11200000,
      listingType: 'sale',
      propertyType: 'apartment',
      location: {
        address: 'Science City Road, Sola',
        city: 'Ahmedabad',
        state: 'Gujarat',
        postalCode: '380060',
        coordinates: [72.512, 23.0737],
      },
      bedrooms: 3,
      bathrooms: 3,
      area: 2050,
      furnished: 'unfurnished',
      possessionStatus: 'under-construction',
      amenities: ['Clubhouse', 'Pool', 'Co-working lounge', 'Jogging track', 'Sports court'],
      nearbyPlaces: ['Science City – 6 min', 'SG Highway – 10 min', 'School – 5 min'],
      images: imageObjects('apartment', 'Orchard Heights New Home'),
      featured: false,
      agent: secondAgent._id,
      views: 132,
    },
  ];

  const properties = await Property.create(propertyData);
  buyer.favorites = [properties[0]._id, properties[1]._id];
  await buyer.save();

  await Inquiry.create({
    property: properties[0]._id,
    agent: agent._id,
    user: buyer._id,
    name: buyer.name,
    email: buyer.email,
    phone: buyer.phone,
    preferredVisitDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    message: 'I would like to visit this villa this weekend. Please confirm a suitable morning slot.',
  });

  console.log(`Seed complete: ${properties.length} properties, 2 agents, 1 buyer, 1 inquiry`);
  console.log('Buyer login: buyer@havenestate.com / Buyer@123');
  console.log('Agent login: agent@havenestate.com / Agent@123');
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
