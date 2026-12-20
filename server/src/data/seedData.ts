export interface FacilitySeed {
  _id: string;
  name: string;
  resourceType:
    | 'Government Hospital'
    | 'Primary Health Center'
    | 'Community Health Center'
    | 'Public Health Program'
    | 'Diagnostic Center';
  description: string;
  state: string;
  district: string;
  city: string;
  address: string;
  coordinates: { lat: number; lng: number };
  services: string[];
  specialties: string[];
  eligibility: string;
  contactPhone: string;
  officialWebsite: string;
  source: string;
  verificationStatus: 'verified' | 'sample-demo' | 'pending-review';
  isSampleData: boolean;
  verifiedAt: string;
}

export interface ProgramSeed {
  _id: string;
  name: string;
  shortName: string;
  category: string;
  description: string;
  coverage: string;
  eligibility: string;
  state: string;
  officialWebsite: string;
  source: string;
  isSampleData: boolean;
  verificationStatus: 'verified' | 'sample-demo' | 'pending-review';
}

export interface CampaignSeed {
  _id: string;
  name: string;
  organizer: string;
  eventType:
    | 'Free Medical Camp'
    | 'Health Screening'
    | 'Awareness Program'
    | 'Vaccination Drive'
    | 'Community Health Initiative';
  specialty: string;
  date: string;
  time: string;
  venue: string;
  city: string;
  district: string;
  state: string;
  coordinates: { lat: number; lng: number };
  services: string[];
  eligibility: string;
  registrationInfo: string;
  contactDetails: string;
  source: string;
  verificationStatus: 'verified' | 'sample-demo' | 'pending-review';
  isSampleData: boolean;
}

export interface WellnessArticleSeed {
  _id: string;
  title: string;
  category: 'Lifestyle' | 'Nutrition' | 'Herbs & Spices' | 'Daily Routine' | 'Mindfulness';
  summary: string;
  content: string;
  traditionalClaim: string;
  evidenceNote: string;
  precautions: string;
  source: string;
  tags: string[];
  isSampleData: boolean;
}

export const SAMPLE_FACILITIES: FacilitySeed[] = [
  {
    _id: 'fac-1',
    name: 'Osmania General Hospital (Sample Entry)',
    resourceType: 'Government Hospital',
    description:
      'Tertiary care public hospital directory entry illustrating subsidized outpatient, emergency, and specialty healthcare services.',
    state: 'Telangana',
    district: 'Hyderabad',
    city: 'Hyderabad',
    address: 'Afzal Gunj, Hyderabad, Telangana (Sample directory address)',
    coordinates: { lat: 17.3753, lng: 78.4744 },
    services: ['Outpatient Care', 'Emergency Services', 'General Medicine', 'Diagnostics'],
    specialties: ['Internal Medicine', 'Pediatrics', 'Orthopedics', 'Cardiology'],
    eligibility: 'Open to all citizens; free or subsidized care per state public hospital policy.',
    contactPhone: 'Verify via official state portal',
    officialWebsite: 'https://health.telangana.gov.in',
    source: 'Sample Demo Directory — verify locally before visiting',
    verificationStatus: 'sample-demo',
    isSampleData: true,
    verifiedAt: '2026-12-01',
  },
  {
    _id: 'fac-2',
    name: 'District Government Hospital Vijayawada (Sample Entry)',
    resourceType: 'Government Hospital',
    description:
      'Representative district-level public hospital providing maternal care, general consultation, immunizations, and essential lab testing.',
    state: 'Andhra Pradesh',
    district: 'NTR',
    city: 'Vijayawada',
    address: 'Gunadala area, Vijayawada, Andhra Pradesh (Sample entry)',
    coordinates: { lat: 16.5062, lng: 80.648 },
    services: ['Maternal & Child Health', 'General OPD', 'Pharmacy', 'Lab Tests'],
    specialties: ['Obstetrics', 'General Medicine', 'ENT', 'Ophthalmology'],
    eligibility: 'Open to all residents with subsidized services under public health schemes.',
    contactPhone: 'Verify via official state portal',
    officialWebsite: 'https://hmfw.ap.gov.in',
    source: 'Sample Demo Directory — verify locally before visiting',
    verificationStatus: 'sample-demo',
    isSampleData: true,
    verifiedAt: '2026-12-01',
  },
  {
    _id: 'fac-3',
    name: 'Primary Health Center — Rural Outreach (Sample Entry)',
    resourceType: 'Primary Health Center',
    description:
      'First-contact community health facility offering preventive screening, basic maternal care, vaccinations, and essential medicines.',
    state: 'Telangana',
    district: 'Warangal',
    city: 'Warangal',
    address: 'Hanamkonda Block, Warangal District (Sample entry)',
    coordinates: { lat: 17.9689, lng: 79.5941 },
    services: ['Immunization', 'Antenatal Checkups', 'Essential Medicines', 'First Aid'],
    specialties: ['Primary Care', 'Preventive Medicine', 'Maternal Health'],
    eligibility: 'Open to local community residents at no or minimal cost.',
    contactPhone: 'Verify via local PHC office',
    officialWebsite: 'https://nhm.gov.in',
    source: 'Sample Demo Directory — verify locally before visiting',
    verificationStatus: 'sample-demo',
    isSampleData: true,
    verifiedAt: '2026-12-01',
  },
  {
    _id: 'fac-4',
    name: 'Community Health Center — Public Diagnostics (Sample Entry)',
    resourceType: 'Community Health Center',
    description:
      'Secondary rural referral center equipped for basic surgeries, pediatric consultation, and subsidized diagnostic blood panels.',
    state: 'Maharashtra',
    district: 'Pune',
    city: 'Pune',
    address: 'Haveli Block, Pune District (Sample entry)',
    coordinates: { lat: 18.5204, lng: 73.8567 },
    services: ['Diagnostics', 'Emergency Stabilization', 'Specialist Referral', 'Dental Care'],
    specialties: ['General Surgery', 'Pediatrics', 'Gynecology'],
    eligibility: 'Open to all public health beneficiaries and community members.',
    contactPhone: 'Verify via district health office',
    officialWebsite: 'https://arogya.maharashtra.gov.in',
    source: 'Sample Demo Directory — verify locally before visiting',
    verificationStatus: 'sample-demo',
    isSampleData: true,
    verifiedAt: '2026-12-01',
  },
  {
    _id: 'fac-5',
    name: 'Safdarjung Public Health Facility (Sample Entry)',
    resourceType: 'Government Hospital',
    description:
      'Major central government hospital directory example with multi-specialty outpatient clinics and emergency trauma services.',
    state: 'Delhi',
    district: 'South Delhi',
    city: 'New Delhi',
    address: 'Ansari Nagar East, New Delhi (Sample entry)',
    coordinates: { lat: 28.5672, lng: 77.2072 },
    services: ['Emergency Trauma', 'Specialty OPD', 'Free Essential Medicines', 'Radiology'],
    specialties: ['Cardiology', 'Neurology', 'General Medicine', 'Dermatology'],
    eligibility: 'Open to all Indian residents under central public hospital guidelines.',
    contactPhone: 'Verify via official hospital website',
    officialWebsite: 'https://www.vmmc-sjh.nic.in',
    source: 'Sample Demo Directory — verify locally before visiting',
    verificationStatus: 'sample-demo',
    isSampleData: true,
    verifiedAt: '2026-12-01',
  },
  {
    _id: 'fac-6',
    name: 'Jan Aushadhi Subsidized Pharmacy Hub (Sample Entry)',
    resourceType: 'Public Health Program',
    description:
      'Example listing illustrating affordable generic medicine outlets under public healthcare affordability initiatives.',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    city: 'Bengaluru',
    address: 'Jayanagar 4th Block, Bengaluru (Sample entry)',
    coordinates: { lat: 12.9279, lng: 77.5937 },
    services: ['Generic Medicines', 'Affordable OTC Supplies', 'Pharmacist Guidance'],
    specialties: ['Pharmacy', 'Chronic Care Affordability'],
    eligibility: 'Open to all citizens; prescription required for prescription-only medicines.',
    contactPhone: 'Verify via official PMBJP portal',
    officialWebsite: 'https://janaushadhi.gov.in',
    source: 'Sample Demo Directory — verify locally before visiting',
    verificationStatus: 'sample-demo',
    isSampleData: true,
    verifiedAt: '2026-12-01',
  },
];

export const SAMPLE_PROGRAMS: ProgramSeed[] = [
  {
    _id: 'prog-1',
    name: 'Ayushman Bharat — PM-JAY (Reference Info)',
    shortName: 'PM-JAY',
    category: 'Health Insurance',
    description:
      'National public health assurance scheme designed to provide cashless secondary and tertiary hospitalization coverage for eligible families.',
    coverage: 'Check current official coverage limits on the official portal.',
    eligibility: 'Eligible low-income and vulnerable families identified through official criteria.',
    state: 'All India',
    officialWebsite: 'https://pmjay.gov.in',
    source: 'Public Reference Summary — verify eligibility on official portal',
    isSampleData: true,
    verificationStatus: 'sample-demo',
  },
  {
    _id: 'prog-2',
    name: 'Pradhan Mantri Bhartiya Janaushadhi Pariyojana (Reference Info)',
    shortName: 'PMBJP',
    category: 'Affordable Medicines',
    description:
      'Public initiative focused on making quality generic medicines available at significantly reduced prices through dedicated Kendras.',
    coverage: 'Wide catalog of generic medicines and surgical essentials.',
    eligibility: 'Available to all citizens across participating centers.',
    state: 'All India',
    officialWebsite: 'https://janaushadhi.gov.in',
    source: 'Public Reference Summary — verify store locations officially',
    isSampleData: true,
    verificationStatus: 'sample-demo',
  },
  {
    _id: 'prog-3',
    name: 'National Health Mission (NHM) Maternal & Child Care (Reference Info)',
    shortName: 'NHM',
    category: 'Maternal & Child Health',
    description:
      'Umbrella program strengthening primary health centers, immunization drives, and maternal health outreach in urban and rural communities.',
    coverage: 'Preventive checkups, immunizations, and essential referral care.',
    eligibility: 'Community members accessing public health facilities.',
    state: 'All India',
    officialWebsite: 'https://nhm.gov.in',
    source: 'Public Reference Summary — verify local PHC availability',
    isSampleData: true,
    verificationStatus: 'sample-demo',
  },
];

export const SAMPLE_CAMPAIGNS: CampaignSeed[] = [
  {
    _id: 'camp-1',
    name: 'Community Diabetes & BP Screening Camp (Sample Event)',
    organizer: 'Demo District Health Outreach',
    eventType: 'Health Screening',
    specialty: 'General Medicine & Endocrinology',
    date: '2026-12-28',
    time: '09:00 AM – 02:00 PM',
    venue: 'Municipal Community Hall (Sample Venue)',
    city: 'Hyderabad',
    district: 'Hyderabad',
    state: 'Telangana',
    coordinates: { lat: 17.385, lng: 78.4867 },
    services: ['Blood Sugar Check', 'Blood Pressure Screening', 'Lifestyle Counseling'],
    eligibility: 'Open to adults aged 18+ (Sample demonstration listing).',
    registrationInfo: 'Walk-in registration on site. Note: Sample event for platform demo only.',
    contactDetails: 'Admins can replace with verified local contact details.',
    source: 'Sample Demo Event — not a live scheduled camp',
    verificationStatus: 'sample-demo',
    isSampleData: true,
  },
  {
    _id: 'camp-2',
    name: 'Rural Eye Care & Cataract Awareness Drive (Sample Event)',
    organizer: 'Demo Community Vision Initiative',
    eventType: 'Free Medical Camp',
    specialty: 'Ophthalmology',
    date: '2027-01-05',
    time: '08:30 AM – 01:30 PM',
    venue: 'Primary Health Center Grounds (Sample Venue)',
    city: 'Vijayawada',
    district: 'NTR',
    state: 'Andhra Pradesh',
    coordinates: { lat: 16.5193, lng: 80.6305 },
    services: ['Vision Acuity Screening', 'Referral Guidance', 'Eye Hygiene Education'],
    eligibility: 'Open to all age groups (Sample demonstration listing).',
    registrationInfo: 'Pre-registration at PHC counter. Sample event for demo purposes.',
    contactDetails: 'Verify locally before publishing live events.',
    source: 'Sample Demo Event — not a live scheduled camp',
    verificationStatus: 'sample-demo',
    isSampleData: true,
  },
  {
    _id: 'camp-3',
    name: 'Childhood Immunization & Wellness Awareness (Sample Event)',
    organizer: 'Demo Public Health Wing',
    eventType: 'Vaccination Drive',
    specialty: 'Pediatrics',
    date: '2027-01-12',
    time: '10:00 AM – 03:00 PM',
    venue: 'Anganwadi Cluster Center (Sample Venue)',
    city: 'Pune',
    district: 'Pune',
    state: 'Maharashtra',
    coordinates: { lat: 18.5314, lng: 73.8446 },
    services: ['Routine Immunization Info', 'Growth Monitoring', 'Parent Nutrition Q&A'],
    eligibility: 'Families with infants and young children (Sample listing).',
    registrationInfo: 'Bring child immunization card when attending real local drives.',
    contactDetails: 'Replace with verified district office details.',
    source: 'Sample Demo Event — not a live scheduled camp',
    verificationStatus: 'sample-demo',
    isSampleData: true,
  },
  {
    _id: 'camp-4',
    name: 'Women Preventive Health & Anemia Awareness (Sample Event)',
    organizer: 'Demo Community Wellness Network',
    eventType: 'Awareness Program',
    specialty: 'Women’s Health',
    date: '2027-01-18',
    time: '10:00 AM – 01:00 PM',
    venue: 'Town Hall Seminar Room (Sample Venue)',
    city: 'Bengaluru',
    district: 'Bengaluru Urban',
    state: 'Karnataka',
    coordinates: { lat: 12.9716, lng: 77.5946 },
    services: ['Iron Nutrition Education', 'Hemoglobin Screening Info', 'Q&A with Clinicians'],
    eligibility: 'Open to women and adolescent girls (Sample listing).',
    registrationInfo: 'Free community entry (Sample event for demonstration).',
    contactDetails: 'Replace with verified organizer contact.',
    source: 'Sample Demo Event — not a live scheduled camp',
    verificationStatus: 'sample-demo',
    isSampleData: true,
  },
];

export const SAMPLE_WELLNESS_ARTICLES: WellnessArticleSeed[] = [
  {
    _id: 'art-1',
    title: 'Dinacharya: Structuring a Balanced Daily Routine',
    category: 'Daily Routine',
    summary:
      'Exploring the traditional Ayurvedic concept of aligning waking, meals, movement, and rest with consistent daily rhythms.',
    content:
      'In Ayurvedic tradition, Dinacharya refers to a mindful daily routine designed to support steadiness and general wellbeing. Practical adaptations include waking at a consistent time, hydrating with water, eating regular balanced meals, enjoying gentle morning movement, and winding down screens before sleep.',
    traditionalClaim:
      'Traditionally believed to support digestion, energy steadiness, and restful sleep by keeping daily habits in harmony with natural cycles.',
    evidenceNote:
      'Modern sleep and chronobiology research broadly supports consistent sleep-wake times, regular meal schedules, and morning daylight exposure for general wellbeing.',
    precautions:
      'Adapt routines gently to your work schedule, climate, and medical needs. It is not a substitute for treating sleep disorders or chronic illness.',
    source: 'Educational Ayurvedic Wellness Reference',
    tags: ['routine', 'sleep', 'energy', 'habits'],
    isSampleData: true,
  },
  {
    _id: 'art-2',
    title: 'Turmeric (Haldi) in Everyday Culinary Wellness',
    category: 'Herbs & Spices',
    summary:
      'Understanding the culinary heritage of turmeric, its active compound curcumin, and realistic evidence-based precautions.',
    content:
      'Turmeric has been used for centuries in Indian kitchens for color, flavor, and traditional warmth. In home cooking, it pairs naturally with lentils, vegetables, and black pepper. Enjoying culinary amounts as part of diverse meals is widely considered a safe dietary habit for most adults.',
    traditionalClaim:
      'Traditionally used in warm milk or food preparations to support general comfort, joint ease, and seasonal resilience.',
    evidenceNote:
      'Laboratory and preliminary clinical studies examine curcumin for antioxidant and mild anti-inflammatory properties, though absorption from food is low and results vary across conditions.',
    precautions:
      'High-dose turmeric or curcumin supplements may interact with blood thinners or cause stomach upset. Always consult a doctor before taking concentrated herbal supplements.',
    source: 'Educational Ayurvedic & Nutrition Reference',
    tags: ['turmeric', 'spices', 'culinary', 'nutrition'],
    isSampleData: true,
  },
  {
    _id: 'art-3',
    title: 'Mindful Eating & Balanced Warm Meals (Ahara)',
    category: 'Nutrition',
    summary:
      'How traditional principles of eating calmly, chewing thoroughly, and favoring freshly cooked whole foods complement modern nutrition.',
    content:
      'Ahara emphasizes not only what we eat, but also how we eat. Choosing freshly prepared seasonal vegetables, whole grains, legumes, and healthy fats while eating without distractions supports satisfaction and digestion.',
    traditionalClaim:
      'Traditionally viewed as a cornerstone of strong digestion (Agni) and sustained vitality.',
    evidenceNote:
      'Behavioral nutrition research links mindful, unhurried eating to better satiety cues and healthier food choices.',
    precautions:
      'Individuals with diabetes, kidney disease, food allergies, or specialized clinical diets should follow guidance from a qualified dietitian or physician.',
    source: 'Educational Ayurvedic Wellness Reference',
    tags: ['mindful eating', 'ahara', 'digestion', 'indian food'],
    isSampleData: true,
  },
  {
    _id: 'art-4',
    title: 'Ginger & Tulsi Herbal Tea: Comfort & Safety Notes',
    category: 'Herbs & Spices',
    summary:
      'A balanced look at popular kitchen infusions for throat comfort, along with clear guidance on when to seek medical care.',
    content:
      'Warm infusions made with fresh ginger or a few tulsi leaves are widely enjoyed across India as soothing beverages, especially during cooler weather. Sipping warm fluids helps maintain hydration.',
    traditionalClaim:
      'Traditionally used to soothe minor throat discomfort and support general respiratory comfort.',
    evidenceNote:
      'Warm liquids are generally comforting for mild throat irritation, and ginger has moderate evidence for helping mild nausea. Tulsi research remains largely preliminary.',
    precautions:
      'Herbal teas do not cure infections, asthma, or severe fever. Seek prompt medical attention for difficulty breathing, persistent high fever, or chest pain. Avoid concentrated extracts during pregnancy without medical advice.',
    source: 'Educational Ayurvedic Wellness Reference',
    tags: ['ginger', 'tulsi', 'tea', 'hydration'],
    isSampleData: true,
  },
  {
    _id: 'art-5',
    title: 'Simple Breathing Practices for Everyday Calm',
    category: 'Mindfulness',
    summary:
      'Gentle slow-breathing techniques inspired by Pranayama to help ease everyday tension and support relaxation.',
    content:
      'Slow, comfortable breathing—such as inhaling gently for 4 seconds and exhaling slowly for 6 seconds—can be practiced seated for a few minutes each day. Focus on comfort rather than forcing or holding the breath.',
    traditionalClaim:
      'Traditionally practiced to cultivate mental clarity, emotional steadiness, and calm.',
    evidenceNote:
      'Controlled slow breathing is supported by clinical studies for activating the relaxation response and modestly lowering perceived stress.',
    precautions:
      'Stop if you feel dizzy or short of breath. People with severe heart or lung conditions should consult their clinician before trying breath-retention exercises.',
    source: 'Educational Wellness Reference',
    tags: ['breathing', 'stress', 'pranayama', 'calm'],
    isSampleData: true,
  },
];
