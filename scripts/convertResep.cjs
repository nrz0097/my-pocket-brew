const fs = require('fs');
const path = require('path');

const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../resep-data.json'), 'utf8'));

const packagingIds = new Set([
  'z1pq9rooh', // Cup Plastik
  '8hqtaivoi', // Tutup Cup (Lid) / Sedotan
  'h6wj2ngh7', // Botol Kemasan
  'o6474wuo6', // Tutup Botol / Label Stiker
  'wvr4ncbp2'  // Paper Tray / Kemasan Snack
]);

const active = data.products.filter(p => !p.isDeleted);

// Cek keunikan ID dan Nama
const idSet = new Set();
const nameSet = new Set();
for (const p of active) {
  if (idSet.has(p.id)) {
    console.warn('Duplicate product id:', p.id);
  }
  idSet.add(p.id);

  const cleanName = p.name.trim().toLowerCase();
  if (nameSet.has(cleanName)) {
    console.warn('Duplicate product name:', p.name);
  }
  nameSet.add(cleanName);
}
console.log('Total active products:', active.length, 'Unique IDs:', idSet.size, 'Unique Names:', nameSet.size);

const generated = active.map(p => {
  const isBotol = p.category === 'Kopi botol' || p.recipe.some(r => r.materialId === 'h6wj2ngh7');
  const isSnack = p.category === 'Snack';
  const isSoda = p.recipe.some(r => r.estimatedMaterialName.toLowerCase().includes('soda'));
  const isEspresso = p.name === 'ESPRESSO' || p.name === 'EXTRA SHOT';
  const isDrip = p.name.includes('VIETNAM DRIP');
  const isAmericano = p.name === 'ICE BLACK' || p.name === 'LONG BLACK';
  const isTeh = p.recipe.some(r => r.estimatedMaterialName.toLowerCase().includes('teh'));
  
  let suhuSaji = 'dingin';
  if (isSnack) {
    suhuSaji = 'panas';
  } else if (isEspresso || isDrip) {
    suhuSaji = 'panas';
  } else if (p.name === 'LONG BLACK') {
    suhuSaji = 'keduanya';
  } else {
    suhuSaji = 'dingin';
  }

  let gelasUkuran = '16 oz';
  if (isBotol) {
    gelasUkuran = 'Botol 250ml';
  } else if (isSnack) {
    gelasUkuran = 'Paper Tray';
  } else if (isEspresso) {
    gelasUkuran = 'Single/Double Cup';
  } else if (isDrip) {
    gelasUkuran = 'Drip Glass';
  } else if (p.name === 'AIR MINERAL') {
    gelasUkuran = 'Botol 600ml';
  }

  let kategori = p.category;
  if (kategori === 'Kopi botol') kategori = 'Kopi Botol';

  const bahan = p.recipe
    .filter(r => !packagingIds.has(r.materialId))
    .map(r => ({
      nama: r.estimatedMaterialName,
      takaran: `${r.amount} ${r.estimatedUnit}`
    }));

  let catatan = '';
  if (p.description && p.notes) {
    catatan = `${p.description}. ${p.notes}`;
  } else if (p.description) {
    catatan = p.description;
  } else if (p.notes) {
    catatan = p.notes;
  }

  let langkah = [];
  if (isSnack) {
    langkah = [
      'Goreng bahan ke dalam minyak panas dengan suhu tepat hingga matang merata.',
      'Tiriskan minyak berlebih dan taburkan bumbu gurih secara merata.',
      'Tata di atas wadah saji bersama pelengkap saus sambal atau mayones.'
    ];
  } else if (isBotol) {
    langkah = [
      'Larutkan krimer bubuk dan pemanis/sirup dengan sedikit air hangat di wadah mixing.',
      'Tambahkan susu dan air ekstraksi espresso pekat, aduk hingga tercampur rata (homogen).',
      'Tuangkan ke dalam botol kemasan, tutup rapat, dan dinginkan di dalam chiller.'
    ];
  } else if (isSoda) {
    langkah = [
      'Tuangkan sirup/pemanis atau puree rasa ke dasar gelas saji.',
      'Isi gelas dengan es batu dan tuang air soda secara perlahan.',
      'Tuang espresso secara perlahan (floating) di atas es batu agar terbentuk layer visual.'
    ];
  } else if (isEspresso) {
    langkah = [
      'Timbang bubuk kopi sesuai takaran ke portafilter.',
      'Ratakan dengan distributor lalu lakukan tamping secara presisi.',
      'Pasang portafilter ke group head dan lakukan ekstraksi espresso.'
    ];
  } else if (isDrip) {
    langkah = [
      'Tuang susu kental manis ke dasar gelas saji.',
      'Pasang dripper Vietnam di atas gelas, masukkan bubuk kopi dan pasang tamper saringan.',
      'Tuangkan air panas perlahan untuk blooming, lalu tuang sisa air panas dan tunggu proses dripping selesai.',
      'Aduk rata sebelum disajikan.'
    ];
  } else if (isAmericano) {
    langkah = [
      'Siapkan air mineral dingin dan es batu di dalam gelas saji.',
      'Ekstrak espresso secara segar.',
      'Tuangkan espresso di atas air dan es batu, sajikan segera.'
    ];
  } else if (isTeh) {
    langkah = [
      'Seduh base teh atau konsentrat teh dengan takaran yang pas.',
      'Campurkan pemanis/sirup dan aduk hingga larut sempurna.',
      'Beri es batu hingga penuh dan tambahkan garnish buah di atasnya.'
    ];
  } else if (p.category === 'Non Kopi') {
    langkah = [
      'Larutkan bubuk rasa dan krimer dengan sedikit air hangat hingga tidak menggumpal.',
      'Tambahkan pemanis dan susu fresh milk, aduk hingga merata.',
      'Tambahkan es batu hingga penuh dan beri topping garnish jika ada.'
    ];
  } else if (p.name === 'AIR MINERAL') {
    langkah = [
      'Sajikan dalam keadaan dingin atau dengan gelas berisi es batu sesuai permintaan pelanggan.'
    ];
  } else {
    // Default Kopi Susu
    langkah = [
      'Campurkan krimer bubuk, air mineral, dan pemanis (gula aren/sirup/SKM) di dasar gelas.',
      'Tambahkan susu fresh milk dingin lalu aduk perlahan.',
      'Isi gelas dengan es batu secukupnya.',
      'Tuangkan ekstraksi espresso di bagian atas, beri topping krim/crumble jika tertera.'
    ];
  }

  return {
    id: p.id,
    nama: p.name.trim(),
    kategori,
    suhuSaji,
    gelasUkuran,
    bahan,
    langkah,
    catatan: catatan ? catatan.charAt(0).toUpperCase() + catatan.slice(1) : undefined
  };
});

const fileContent = `import type { ResepMenu } from '../../db/types'

export const RESEP_MENU_PRESET: Omit<ResepMenu, 'dibuatPada'>[] = ${JSON.stringify(generated, null, 2)}
`;

fs.writeFileSync(
  path.join(__dirname, '../src/features/resep/resepPresets.ts'),
  fileContent,
  'utf8'
);

console.log('Successfully generated src/features/resep/resepPresets.ts with', generated.length, 'recipes.');
