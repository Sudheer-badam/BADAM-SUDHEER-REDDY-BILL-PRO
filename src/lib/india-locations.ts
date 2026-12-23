export interface MandalData {
  name: string;
  villages: string[];
}

export interface DistrictData {
  name: string;
  mandals: MandalData[];
}

export interface StateData {
  name: string;
  districts: DistrictData[];
}

export const INDIA_LOCATIONS: StateData[] = [
  {
    name: 'Andhra Pradesh',
    districts: [
      {
        name: 'Anantapur',
        mandals: [
          { name: 'Anantapur', villages: ['Anantapur Urban', 'Anantapur Rural', 'Kakkalapalle', 'Narayanapuram'] },
          { name: 'Dharmavaram', villages: ['Dharmavaram', 'Kunuthuru', 'Regatipalle'] },
          { name: 'Gooty', villages: ['Gooty', 'Kojjepalle', 'Peddavadugur'] },
          { name: 'Tadipatri', villages: ['Tadipatri', 'Chukkalur', 'Yellanur'] },
        ],
      },
      {
        name: 'Chittoor',
        mandals: [
          { name: 'Chittoor', villages: ['Chittoor', 'Greemspet', 'Kattamanchi'] },
          { name: 'Madanapalle', villages: ['Madanapalle', 'B.Kothakota', 'Nimmanapalle'] },
          { name: 'Tirupati Urban', villages: ['Tirupati', 'Tiruchanur', 'Akkarampalle'] },
          { name: 'Palamaner', villages: ['Palamaner', 'Gangavaram', 'Baireddipalle'] },
        ],
      },
      {
        name: 'East Godavari',
        mandals: [
          { name: 'Kakinada Urban', villages: ['Kakinada', 'Sarpavaram', 'Ramanayyapeta'] },
          { name: 'Rajahmundry Urban', villages: ['Rajahmundry', 'Dowleswaram', 'Morampudi'] },
          { name: 'Amalapuram', villages: ['Amalapuram', 'Bandarulanka', 'Edarapalle'] },
        ],
      },
      {
        name: 'Guntur',
        mandals: [
          { name: 'Guntur East', villages: ['Guntur', 'Nallapadu', 'Gorantla'] },
          { name: 'Tenali', villages: ['Tenali', 'Angalakuduru', 'Pinapadu'] },
          { name: 'Mangalagiri', villages: ['Mangalagiri', 'Tadepalle', 'Atmakur'] },
        ],
      },
      {
        name: 'Krishna',
        mandals: [
          { name: 'Vijayawada Central', villages: ['Vijayawada', 'Patamata', 'Benz Circle'] },
          { name: 'Machilipatnam', villages: ['Machilipatnam', 'Chilakalapudi', 'Pedana'] },
          { name: 'Gudivada', villages: ['Gudivada', 'Moturu', 'Bethavolu'] },
        ],
      },
      {
        name: 'Kurnool',
        mandals: [
          { name: 'Kurnool', villages: ['Kurnool', 'Kallur', 'Joharapuram'] },
          { name: 'Nandyal', villages: ['Nandyal', 'Chapirevula', 'Panyam'] },
          { name: 'Adoni', villages: ['Adoni', 'Mandagiri', 'Isvi'] },
        ],
      },
      {
        name: 'Nellore',
        mandals: [
          { name: 'Nellore', villages: ['Nellore', 'Kovur', 'Allipuram'] },
          { name: 'Gudur', villages: ['Gudur', 'Chillakur', 'Kota'] },
          { name: 'Kavali', villages: ['Kavali', 'Maddurupadu', 'Musunuru'] },
        ],
      },
      {
        name: 'Visakhapatnam',
        mandals: [
          { name: 'Visakhapatnam Urban', villages: ['Visakhapatnam', 'MVP Colony', 'Madhurawada', 'Gajuwaka'] },
          { name: 'Bheemunipatnam', villages: ['Bheemunipatnam', 'Tagarapuvalasa', 'Kapuluppada'] },
        ],
      },
      { name: 'NTR (Vijayawada)', mandals: [{ name: 'Vijayawada Central', villages: ['Vijayawada', 'Patamata', 'Benz Circle'] }] },
      { name: 'Tirupati', mandals: [{ name: 'Tirupati Urban', villages: ['Tirupati', 'Tiruchanur', 'Renigunta'] }] },
      { name: 'Sri Sathya Sai', mandals: [{ name: 'Puttaparthi', villages: ['Puttaparthi', 'Dharmavaram', 'Kadiri'] }] },
      { name: 'Nandyal', mandals: [{ name: 'Nandyal', villages: ['Nandyal', 'Allagadda', 'Banaganapalle'] }] },
      { name: 'Anakapalli', mandals: [{ name: 'Anakapalli', villages: ['Anakapalli', 'Narsipatnam', 'Yelamanchili'] }] },
      { name: 'Kakinada', mandals: [{ name: 'Kakinada Urban', villages: ['Kakinada', 'Samalkot', 'Peddapuram'] }] },
      { name: 'Dr. B.R. Ambedkar Konaseema', mandals: [{ name: 'Amalapuram', villages: ['Amalapuram', 'Razole', 'Mummidivaram'] }] },
      { name: 'Eluru', mandals: [{ name: 'Eluru', villages: ['Eluru', 'Jangareddygudem', 'Nuzvid'] }] },
      { name: 'Palnadu', mandals: [{ name: 'Narasaraopet', villages: ['Narasaraopet', 'Chilakaluripet', 'Sattenapalle'] }] },
      { name: 'Bapatla', mandals: [{ name: 'Bapatla', villages: ['Bapatla', 'Chirala', 'Repalle'] }] },
      { name: 'Annamayya', mandals: [{ name: 'Rayachoti', villages: ['Rayachoti', 'Madanapalle', 'Rajampet'] }] },
      { name: 'YSR Kadapa', mandals: [{ name: 'Kadapa', villages: ['Kadapa', 'Proddatur', 'Pulivendula'] }] },
      { name: 'Prakasam', mandals: [{ name: 'Ongole', villages: ['Ongole', 'Markapur', 'Kanigiri'] }] },
      { name: 'Srikakulam', mandals: [{ name: 'Srikakulam', villages: ['Srikakulam', 'Palasa', 'Amadalavalasa'] }] },
      { name: 'Vizianagaram', mandals: [{ name: 'Vizianagaram', villages: ['Vizianagaram', 'Bobbili', 'Cheepurupalli'] }] },
      { name: 'Parvathipuram Manyam', mandals: [{ name: 'Parvathipuram', villages: ['Parvathipuram', 'Salur', 'Palakonda'] }] },
      { name: 'Alluri Sitharama Raju', mandals: [{ name: 'Paderu', villages: ['Paderu', 'Araku Valley', 'Chintapalli'] }] },
      { name: 'West Godavari', mandals: [{ name: 'Bhimavaram', villages: ['Bhimavaram', 'Tadepalligudem', 'Tanuku'] }] },
    ],
  },
  {
    name: 'Telangana',
    districts: [
      {
        name: 'Hyderabad',
        mandals: [
          { name: 'Amberpet', villages: ['Amberpet', 'Tilak Nagar', 'Golnaka'] },
          { name: 'Charminar', villages: ['Charminar', 'Moghalpura', 'Shalibanda'] },
          { name: 'Khairatabad', villages: ['Khairatabad', 'Banjara Hills', 'Jubilee Hills', 'Somajiguda'] },
          { name: 'Secunderabad', villages: ['Secunderabad', 'Begumpet', 'Trimulgherry'] },
        ],
      },
      {
        name: 'Rangareddy',
        mandals: [
          { name: 'Serilingampally', villages: ['Gachibowli', 'Madhapur', 'Kondapur', 'Miyapur'] },
          { name: 'Rajendranagar', villages: ['Rajendranagar', 'Attapur', 'Shamshabad'] },
        ],
      },
      {
        name: 'Warangal',
        mandals: [
          { name: 'Warangal', villages: ['Warangal', 'Hanamkonda', 'Kazipet'] },
        ],
      },
    ],
  },
  {
    name: 'Karnataka',
    districts: [
      {
        name: 'Bengaluru Urban',
        mandals: [
          { name: 'Bengaluru North', villages: ['Yelahanka', 'Hebbal', 'Malleshwaram'] },
          { name: 'Bengaluru South', villages: ['Jayanagar', 'Koramangala', 'BTM Layout', 'Electronic City'] },
          { name: 'Bengaluru East', villages: ['Whitefield', 'Indiranagar', 'KR Puram'] },
        ],
      },
      {
        name: 'Mysuru',
        mandals: [
          { name: 'Mysuru', villages: ['Mysuru City', 'Vijayanagar', 'Saraswathipuram'] },
        ],
      },
    ],
  },
  {
    name: 'Tamil Nadu',
    districts: [
      {
        name: 'Chennai',
        mandals: [
          { name: 'Egmore', villages: ['Egmore', 'Nungambakkam', 'Kilpauk'] },
          { name: 'Mylapore', villages: ['Mylapore', 'Adyar', 'T. Nagar'] },
          { name: 'Guindy', villages: ['Guindy', 'Velachery', 'Saidapet'] },
        ],
      },
      {
        name: 'Coimbatore',
        mandals: [
          { name: 'Coimbatore North', villages: ['Gandhipuram', 'RS Puram', 'Peelamedu'] },
        ],
      },
    ],
  },
  {
    name: 'Maharashtra',
    districts: [
      {
        name: 'Mumbai',
        mandals: [
          { name: 'Andheri', villages: ['Andheri West', 'Andheri East', 'Juhu'] },
          { name: 'Borivali', villages: ['Borivali', 'Kandivali', 'Malad'] },
          { name: 'South Mumbai', villages: ['Colaba', 'Fort', 'Dadar'] },
        ],
      },
      {
        name: 'Pune',
        mandals: [
          { name: 'Pune City', villages: ['Shivajinagar', 'Kothrud', 'Hinjewadi', 'Viman Nagar'] },
        ],
      },
    ],
  },
  {
    name: 'Delhi',
    districts: [
      {
        name: 'New Delhi',
        mandals: [
          { name: 'Connaught Place', villages: ['Connaught Place', 'Chanakyapuri', 'Parliament Street'] },
        ],
      },
      {
        name: 'South Delhi',
        mandals: [
          { name: 'Hauz Khas', villages: ['Hauz Khas', 'Saket', 'Greater Kailash'] },
        ],
      },
    ],
  },
  { name: 'Gujarat', districts: [{ name: 'Ahmedabad', mandals: [{ name: 'Ahmedabad City', villages: ['Navrangpura', 'Satellite', 'Maninagar'] }] }] },
  { name: 'Kerala', districts: [{ name: 'Ernakulam', mandals: [{ name: 'Kanayannur', villages: ['Kochi', 'Edappally', 'Kakkanad'] }] }] },
  { name: 'Rajasthan', districts: [{ name: 'Jaipur', mandals: [{ name: 'Jaipur', villages: ['Jaipur City', 'Malviya Nagar', 'Vaishali Nagar'] }] }] },
  { name: 'Uttar Pradesh', districts: [{ name: 'Lucknow', mandals: [{ name: 'Lucknow', villages: ['Gomti Nagar', 'Hazratganj', 'Alambagh'] }] }] },
  { name: 'West Bengal', districts: [{ name: 'Kolkata', mandals: [{ name: 'Kolkata', villages: ['Salt Lake', 'Park Street', 'Ballygunge'] }] }] },
  { name: 'Bihar', districts: [{ name: 'Patna', mandals: [{ name: 'Patna Sadar', villages: ['Patna', 'Kankarbagh', 'Boring Road'] }] }] },
  { name: 'Madhya Pradesh', districts: [{ name: 'Indore', mandals: [{ name: 'Indore', villages: ['Vijay Nagar', 'Palasia', 'Rajwada'] }] }] },
  { name: 'Odisha', districts: [{ name: 'Khordha', mandals: [{ name: 'Bhubaneswar', villages: ['Bhubaneswar', 'Patia', 'Saheed Nagar'] }] }] },
  { name: 'Punjab', districts: [{ name: 'Ludhiana', mandals: [{ name: 'Ludhiana East', villages: ['Ludhiana', 'Sarabha Nagar', 'Model Town'] }] }] },
  { name: 'Haryana', districts: [{ name: 'Gurugram', mandals: [{ name: 'Gurugram', villages: ['DLF Phase 1', 'Sohna Road', 'Sector 14'] }] }] },
  { name: 'Assam', districts: [{ name: 'Kamrup Metropolitan', mandals: [{ name: 'Guwahati', villages: ['Guwahati', 'Dispur', 'Beltola'] }] }] },
  { name: 'Jharkhand', districts: [{ name: 'Ranchi', mandals: [{ name: 'Ranchi', villages: ['Ranchi', 'Lalpur', 'Doranda'] }] }] },
  { name: 'Chhattisgarh', districts: [{ name: 'Raipur', mandals: [{ name: 'Raipur', villages: ['Raipur', 'Shankar Nagar', 'Telibandha'] }] }] },
  { name: 'Uttarakhand', districts: [{ name: 'Dehradun', mandals: [{ name: 'Dehradun', villages: ['Dehradun', 'Rajpur Road', 'Clement Town'] }] }] },
  { name: 'Himachal Pradesh', districts: [{ name: 'Shimla', mandals: [{ name: 'Shimla Urban', villages: ['Shimla', 'Sanjauli', 'Chotta Shimla'] }] }] },
  { name: 'Goa', districts: [{ name: 'North Goa', mandals: [{ name: 'Tiswadi', villages: ['Panaji', 'Dona Paula', 'Old Goa'] }] }] },
  { name: 'Arunachal Pradesh', districts: [{ name: 'Papum Pare', mandals: [{ name: 'Itanagar', villages: ['Itanagar', 'Naharlagun'] }] }] },
  { name: 'Manipur', districts: [{ name: 'Imphal West', mandals: [{ name: 'Lamphelpat', villages: ['Imphal'] }] }] },
  { name: 'Meghalaya', districts: [{ name: 'East Khasi Hills', mandals: [{ name: 'Mylliem', villages: ['Shillong'] }] }] },
  { name: 'Mizoram', districts: [{ name: 'Aizawl', mandals: [{ name: 'Tlangnuam', villages: ['Aizawl'] }] }] },
  { name: 'Nagaland', districts: [{ name: 'Kohima', mandals: [{ name: 'Kohima', villages: ['Kohima'] }] }] },
  { name: 'Sikkim', districts: [{ name: 'Gangtok', mandals: [{ name: 'Gangtok', villages: ['Gangtok'] }] }] },
  { name: 'Tripura', districts: [{ name: 'West Tripura', mandals: [{ name: 'Agartala', villages: ['Agartala'] }] }] },
  { name: 'Chandigarh', districts: [{ name: 'Chandigarh', mandals: [{ name: 'Chandigarh', villages: ['Sector 17', 'Sector 22'] }] }] },
  { name: 'Puducherry', districts: [{ name: 'Puducherry', mandals: [{ name: 'Puducherry', villages: ['White Town', 'Auroville'] }] }] },
  { name: 'Jammu and Kashmir', districts: [{ name: 'Srinagar', mandals: [{ name: 'Srinagar', villages: ['Srinagar'] }] }] },
  { name: 'Ladakh', districts: [{ name: 'Leh', mandals: [{ name: 'Leh', villages: ['Leh'] }] }] },
  { name: 'Andaman and Nicobar Islands', districts: [{ name: 'South Andaman', mandals: [{ name: 'Port Blair', villages: ['Sri Vijaya Puram'] }] }] },
  { name: 'Dadra and Nagar Haveli and Daman and Diu', districts: [{ name: 'Daman', mandals: [{ name: 'Daman', villages: ['Daman'] }] }] },
  { name: 'Lakshadweep', districts: [{ name: 'Lakshadweep', mandals: [{ name: 'Kavaratti', villages: ['Kavaratti'] }] }] },
];

export const INDIAN_STATES = INDIA_LOCATIONS.map((s) => s.name);

export function getDistrictsByState(stateName: string): string[] {
  const state = INDIA_LOCATIONS.find((s) => s.name.toLowerCase() === stateName.toLowerCase());
  return state ? state.districts.map((d) => d.name) : [];
}

export function getMandalsByDistrict(stateName: string, districtName: string): string[] {
  const state = INDIA_LOCATIONS.find((s) => s.name.toLowerCase() === stateName.toLowerCase());
  const district = state?.districts.find((d) => d.name.toLowerCase() === districtName.toLowerCase());
  return district ? district.mandals.map((m) => m.name) : [];
}

export function getVillagesByMandal(stateName: string, districtName: string, mandalName: string): string[] {
  const state = INDIA_LOCATIONS.find((s) => s.name.toLowerCase() === stateName.toLowerCase());
  const district = state?.districts.find((d) => d.name.toLowerCase() === districtName.toLowerCase());
  const mandal = district?.mandals.find((m) => m.name.toLowerCase() === mandalName.toLowerCase());
  return mandal ? mandal.villages : [];
}
