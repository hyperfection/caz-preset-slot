import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createCharacter, changeHairColor, changeTopColor, changeBottomColor, changeShoeColor, changeSkinColor, changeIrisColor, changeOuterwearColor, hideOuterwear, showGlasses, hideGlasses, showHeadset, hideHeadset, showRibbon, hideRibbon, setHairStyle, setBodyScale } from './vrm-character.js';

// ===== Real Item Data =====
// Each item: { id, label, emoji, colors?, apply: { target, color } }
// apply.target tells applyItemToCharacter what to change
// Preset items have apply: { preset: true, values: {...} } to set multiple at once

// Hair items now include style + color. gender: 'female'|'male'|'unisex'
const HAIR_ITEMS = [
  { id: 'hair-reset', type: 'reset' },
  // Female styles
  { id: 'hair-f0', label: 'Bob Black',       emoji: '💇‍♀️', colors: ['#1c1318'], gender: 'female', apply: { target: 'hairstyle', style: 'bob', color: 0x1c1318 } },
  { id: 'hair-f1', label: 'Bob Brown',       emoji: '💇‍♀️', colors: ['#8b4513'], gender: 'female', apply: { target: 'hairstyle', style: 'bob', color: 0x8b4513 } },
  { id: 'hair-f2', label: 'Bob Blonde',      emoji: '💇‍♀️', colors: ['#c4a35a'], gender: 'female', apply: { target: 'hairstyle', style: 'bob', color: 0xc4a35a } },
  { id: 'hair-f3', label: 'Long Black',      emoji: '💇‍♀️', colors: ['#1c1318'], gender: 'female', apply: { target: 'hairstyle', style: 'long', color: 0x1c1318 } },
  { id: 'hair-f4', label: 'Long Brown',      emoji: '💇‍♀️', colors: ['#3d2010'], gender: 'female', apply: { target: 'hairstyle', style: 'long', color: 0x3d2010 } },
  { id: 'hair-f5', label: 'Long Wine',       emoji: '💇‍♀️', colors: ['#722f37'], gender: 'female', apply: { target: 'hairstyle', style: 'long', color: 0x722f37 } },
  { id: 'hair-f6', label: 'Ponytail Black',  emoji: '💇‍♀️', colors: ['#1c1318'], gender: 'female', apply: { target: 'hairstyle', style: 'ponytail', color: 0x1c1318 } },
  { id: 'hair-f7', label: 'Ponytail Brown',  emoji: '💇‍♀️', colors: ['#8b4513'], gender: 'female', apply: { target: 'hairstyle', style: 'ponytail', color: 0x8b4513 } },
  { id: 'hair-f8', label: 'Wavy Brown',      emoji: '💇‍♀️', colors: ['#3d2010'], gender: 'female', apply: { target: 'hairstyle', style: 'wavy', color: 0x3d2010 } },
  { id: 'hair-f9', label: 'Wavy Auburn',     emoji: '💇‍♀️', colors: ['#6b2c0f'], gender: 'female', apply: { target: 'hairstyle', style: 'wavy', color: 0x6b2c0f } },
  { id: 'hair-f10', label: 'Wavy Rose Gold', emoji: '💇‍♀️', colors: ['#b76e79'], gender: 'female', apply: { target: 'hairstyle', style: 'wavy', color: 0xb76e79 } },
  { id: 'hair-f11', label: 'Ponytail Black', emoji: '💇‍♀️', colors: ['#1c1318'], gender: 'female', apply: { target: 'hairstyle', style: 'ponytail', color: 0x1c1318 } },
  { id: 'hair-f12', label: 'Ponytail Brown', emoji: '💇‍♀️', colors: ['#8b4513'], gender: 'female', apply: { target: 'hairstyle', style: 'ponytail', color: 0x8b4513 } },
  { id: 'hair-f13', label: 'Twin Tails Black', emoji: '💇‍♀️', colors: ['#1c1318'], gender: 'female', apply: { target: 'hairstyle', style: 'twin-tails', color: 0x1c1318 } },
  { id: 'hair-f14', label: 'Twin Tails Brown', emoji: '💇‍♀️', colors: ['#8b4513'], gender: 'female', apply: { target: 'hairstyle', style: 'twin-tails', color: 0x8b4513 } },
  { id: 'hair-f15', label: 'Bun Black',      emoji: '💇‍♀️', colors: ['#1c1318'], gender: 'female', apply: { target: 'hairstyle', style: 'bun', color: 0x1c1318 } },
  { id: 'hair-f16', label: 'Bun Brown',      emoji: '💇‍♀️', colors: ['#8b4513'], gender: 'female', apply: { target: 'hairstyle', style: 'bun', color: 0x8b4513 } },
  // Male styles
  { id: 'hair-m0', label: 'Default Black',   emoji: '💇‍♂️', colors: ['#1c1318'], gender: 'male', apply: { target: 'hairstyle', style: 'bob', color: 0x1c1318 } },
  { id: 'hair-m1', label: 'Default Brown',   emoji: '💇‍♂️', colors: ['#3d2010'], gender: 'male', apply: { target: 'hairstyle', style: 'bob', color: 0x3d2010 } },
  { id: 'hair-m2', label: 'Messy Black',     emoji: '💇‍♂️', colors: ['#1c1318'], gender: 'male', apply: { target: 'hairstyle', style: 'short-messy', color: 0x1c1318 } },
  { id: 'hair-m3', label: 'Messy Gray',      emoji: '💇‍♂️', colors: ['#808080'], gender: 'male', apply: { target: 'hairstyle', style: 'short-messy', color: 0x808080 } },
  { id: 'hair-m4', label: 'Default Blonde',  emoji: '💇‍♂️', colors: ['#c4a35a'], gender: 'male', apply: { target: 'hairstyle', style: 'bob', color: 0xc4a35a } },
  // Unisex styles
  { id: 'hair-u0', label: 'Default Black',   emoji: '💇', colors: ['#1c1318'], gender: 'unisex', apply: { target: 'hairstyle', style: 'bob', color: 0x1c1318 } },
  { id: 'hair-u1', label: 'Default Brown',   emoji: '💇', colors: ['#8b4513'], gender: 'unisex', apply: { target: 'hairstyle', style: 'bob', color: 0x8b4513 } },
  { id: 'hair-u2', label: 'Default Platinum',emoji: '💇', colors: ['#d4cfc8'], gender: 'unisex', apply: { target: 'hairstyle', style: 'bob', color: 0xd4cfc8 } },
  { id: 'hair-u3', label: 'Default Silver',  emoji: '💇', colors: ['#c0c0c0'], gender: 'unisex', apply: { target: 'hairstyle', style: 'bob', color: 0xc0c0c0 } },
];

const SKIN_ITEMS = [
  { id: 'skin-reset', type: 'reset' },
  { id: 'skin-0', label: 'Fair',       emoji: '🎨', colors: ['#f5deb3'], apply: { target: 'skin', color: 0xf5deb3 } },
  { id: 'skin-1', label: 'Light',      emoji: '🎨', colors: ['#f5d0b8'], apply: { target: 'skin', color: 0xf5d0b8 } },
  { id: 'skin-2', label: 'Medium',     emoji: '🎨', colors: ['#d2a679'], apply: { target: 'skin', color: 0xd2a679 } },
  { id: 'skin-3', label: 'Tan',        emoji: '🎨', colors: ['#c68642'], apply: { target: 'skin', color: 0xc68642 } },
  { id: 'skin-4', label: 'Brown',      emoji: '🎨', colors: ['#8d5524'], apply: { target: 'skin', color: 0x8d5524 } },
  { id: 'skin-5', label: 'Deep',       emoji: '🎨', colors: ['#5c3317'], apply: { target: 'skin', color: 0x5c3317 } },
  { id: 'skin-6', label: 'Porcelain',  emoji: '🎨', colors: ['#fde8d0'], apply: { target: 'skin', color: 0xfde8d0 } },
  { id: 'skin-7', label: 'Warm Beige', emoji: '🎨', colors: ['#e8c4a0'], apply: { target: 'skin', color: 0xe8c4a0 } },
];

const EYE_ITEMS = [
  { id: 'eye-reset', type: 'reset' },
  { id: 'eye-0', label: 'Dark Brown',  emoji: '👁️', colors: ['#4a2a15'], apply: { target: 'iris', color: 0x4a2a15 } },
  { id: 'eye-1', label: 'Hazel',       emoji: '👁️', colors: ['#8b6914'], apply: { target: 'iris', color: 0x8b6914 } },
  { id: 'eye-2', label: 'Green',       emoji: '👁️', colors: ['#2e8b57'], apply: { target: 'iris', color: 0x2e8b57 } },
  { id: 'eye-3', label: 'Blue',        emoji: '👁️', colors: ['#4682b4'], apply: { target: 'iris', color: 0x4682b4 } },
  { id: 'eye-4', label: 'Gray',        emoji: '👁️', colors: ['#778899'], apply: { target: 'iris', color: 0x778899 } },
  { id: 'eye-5', label: 'Amber',       emoji: '👁️', colors: ['#b8860b'], apply: { target: 'iris', color: 0xb8860b } },
  { id: 'eye-6', label: 'Honey',       emoji: '👁️', colors: ['#daa520'], apply: { target: 'iris', color: 0xdaa520 } },
  { id: 'eye-7', label: 'Violet',      emoji: '👁️', colors: ['#6b3fa0'], apply: { target: 'iris', color: 0x6b3fa0 } },
];

const TOP_ITEMS = [
  { id: 'top-reset', type: 'reset' },
  { id: 'top-0', label: 'White Tee',        emoji: '👕', colors: ['#f5f0eb'], apply: { target: 'top', color: 0xf5f0eb } },
  { id: 'top-1', label: 'Black Tee',        emoji: '👕', colors: ['#1a1a1a'], apply: { target: 'top', color: 0x1a1a1a } },
  { id: 'top-2', label: 'Navy Shirt',       emoji: '👕', colors: ['#1a1a3e'], apply: { target: 'top', color: 0x1a1a3e } },
  { id: 'top-3', label: 'Pink Blouse',      emoji: '👕', colors: ['#f0a0b0'], apply: { target: 'top', color: 0xf0a0b0 } },
  { id: 'top-4', label: 'Sky Blue',         emoji: '👕', colors: ['#87ceeb'], apply: { target: 'top', color: 0x87ceeb } },
  { id: 'top-5', label: 'Cream Knit',       emoji: '👕', colors: ['#f5deb3'], apply: { target: 'top', color: 0xf5deb3 } },
  { id: 'top-6', label: 'Sage Green',       emoji: '👕', colors: ['#8fbc8f'], apply: { target: 'top', color: 0x8fbc8f } },
  { id: 'top-7', label: 'Lavender',         emoji: '👕', colors: ['#b0a0d0'], apply: { target: 'top', color: 0xb0a0d0 } },
  { id: 'top-8', label: 'Burgundy',         emoji: '👕', colors: ['#800020'], apply: { target: 'top', color: 0x800020 } },
  { id: 'top-9', label: 'Camel',            emoji: '👕', colors: ['#c19a6b'], apply: { target: 'top', color: 0xc19a6b } },
  { id: 'top-10', label: 'Coral',           emoji: '👕', colors: ['#ff7f50'], apply: { target: 'top', color: 0xff7f50 } },
  { id: 'top-11', label: 'Charcoal',        emoji: '👕', colors: ['#36454f'], apply: { target: 'top', color: 0x36454f } },
];

const OUTER_ITEMS = [
  { id: 'outer-reset', type: 'reset' },
  { id: 'outer-0', label: 'Beige Jacket',    emoji: '🧥', colors: ['#d2b48c'], apply: { target: 'outerwear', color: 0xd2b48c } },
  { id: 'outer-1', label: 'Black Blazer',    emoji: '🧥', colors: ['#1a1a1a'], apply: { target: 'outerwear', color: 0x1a1a1a } },
  { id: 'outer-2', label: 'Denim Jacket',    emoji: '🧥', colors: ['#4682b4'], apply: { target: 'outerwear', color: 0x4682b4 } },
  { id: 'outer-3', label: 'Olive Parka',     emoji: '🧥', colors: ['#556b2f'], apply: { target: 'outerwear', color: 0x556b2f } },
  { id: 'outer-4', label: 'Ivory Coat',      emoji: '🧥', colors: ['#fffff0'], apply: { target: 'outerwear', color: 0xfffff0 } },
  { id: 'outer-5', label: 'Camel Trench',    emoji: '🧥', colors: ['#c19a6b'], apply: { target: 'outerwear', color: 0xc19a6b } },
  { id: 'outer-6', label: 'Navy Cardigan',   emoji: '🧥', colors: ['#1a1a3e'], apply: { target: 'outerwear', color: 0x1a1a3e } },
  { id: 'outer-7', label: 'Gray Hoodie',     emoji: '🧥', colors: ['#808080'], apply: { target: 'outerwear', color: 0x808080 } },
];

const BOTTOM_ITEMS = [
  { id: 'bottom-reset', type: 'reset' },
  { id: 'bottom-0', label: 'Dark Cargo',     emoji: '👖', colors: ['#48443e'], apply: { target: 'bottom', color: 0x48443e } },
  { id: 'bottom-1', label: 'Black Jeans',    emoji: '👖', colors: ['#1a1a1a'], apply: { target: 'bottom', color: 0x1a1a1a } },
  { id: 'bottom-2', label: 'Blue Denim',     emoji: '👖', colors: ['#4169e1'], apply: { target: 'bottom', color: 0x4169e1 } },
  { id: 'bottom-3', label: 'Khaki',          emoji: '👖', colors: ['#c3b091'], apply: { target: 'bottom', color: 0xc3b091 } },
  { id: 'bottom-4', label: 'White Pants',    emoji: '👖', colors: ['#f0ece8'], apply: { target: 'bottom', color: 0xf0ece8 } },
  { id: 'bottom-5', label: 'Olive Chinos',   emoji: '👖', colors: ['#556b2f'], apply: { target: 'bottom', color: 0x556b2f } },
  { id: 'bottom-6', label: 'Plaid Skirt',    emoji: '👖', colors: ['#8b4513'], apply: { target: 'bottom', color: 0x8b4513 } },
  { id: 'bottom-7', label: 'Gray Slacks',    emoji: '👖', colors: ['#696969'], apply: { target: 'bottom', color: 0x696969 } },
  { id: 'bottom-8', label: 'Navy Trousers',  emoji: '👖', colors: ['#000080'], apply: { target: 'bottom', color: 0x000080 } },
  { id: 'bottom-9', label: 'Beige Shorts',   emoji: '👖', colors: ['#f5deb3'], apply: { target: 'bottom', color: 0xf5deb3 } },
];

const GLASSES_ITEMS = [
  { id: 'glasses-reset', type: 'reset' },
  { id: 'glasses-0', label: 'Black Aviator',       emoji: '🕶️', colors: ['#1a1a1a'], apply: { target: 'glasses', color: 0x1a1a1a } },
  { id: 'glasses-1', label: 'Gold Frame',           emoji: '🕶️', colors: ['#daa520'], apply: { target: 'glasses', color: 0xdaa520 } },
  { id: 'glasses-2', label: 'Tortoise Shell',       emoji: '🕶️', colors: ['#8b4513'], apply: { target: 'glasses', color: 0x8b4513 } },
  { id: 'glasses-3', label: 'Silver Round',         emoji: '🕶️', colors: ['#c0c0c0'], apply: { target: 'glasses', color: 0xc0c0c0 } },
  { id: 'glasses-4', label: 'Black Wayfarer',       emoji: '🕶️', colors: ['#0a0a0a'], apply: { target: 'glasses', color: 0x0a0a0a } },
  { id: 'glasses-5', label: 'Rose Gold Cat-eye',    emoji: '🕶️', colors: ['#b76e79'], apply: { target: 'glasses', color: 0xb76e79 } },
];

const HEADSET_ITEMS = [
  { id: 'headset-reset', type: 'reset' },
  { id: 'headset-0', label: 'White Headphones',  emoji: '🎧', colors: ['#f0f0f0'], apply: { target: 'headset', color: 0xf0f0f0 } },
  { id: 'headset-1', label: 'Black Headphones',  emoji: '🎧', colors: ['#1a1a1a'], apply: { target: 'headset', color: 0x1a1a1a } },
  { id: 'headset-2', label: 'Silver Headphones', emoji: '🎧', colors: ['#c0c0c0'], apply: { target: 'headset', color: 0xc0c0c0 } },
  { id: 'headset-3', label: 'Pink Ribbon',       emoji: '🎀', colors: ['#f0a0b0'], gender: 'female', apply: { target: 'ribbon', color: 0xf0a0b0 } },
  { id: 'headset-4', label: 'Red Ribbon',        emoji: '🎀', colors: ['#cc3333'], gender: 'female', apply: { target: 'ribbon', color: 0xcc3333 } },
  { id: 'headset-5', label: 'White Ribbon',      emoji: '🎀', colors: ['#f5f0eb'], gender: 'female', apply: { target: 'ribbon', color: 0xf5f0eb } },
  { id: 'headset-6', label: 'Gold Ribbon',       emoji: '🎀', colors: ['#daa520'], gender: 'female', apply: { target: 'ribbon', color: 0xdaa520 } },
];

const BODY_ITEMS = [
  { id: 'body-reset', type: 'reset' },
  { id: 'body-0', label: 'Slim',      emoji: '🧍', apply: { target: 'bodyScale', scale: 0.85 } },
  { id: 'body-1', label: 'Average',   emoji: '🧍', apply: { target: 'bodyScale', scale: 1.0 } },
  { id: 'body-2', label: 'Athletic',  emoji: '🧍', apply: { target: 'bodyScale', scale: 1.08 } },
  { id: 'body-3', label: 'Curvy',     emoji: '🧍', apply: { target: 'bodyScale', scale: 1.15 } },
  { id: 'body-4', label: 'Petite',    emoji: '🧍', apply: { target: 'bodyScale', scale: 0.9 } },
  { id: 'body-5', label: 'Plus',      emoji: '🧍', apply: { target: 'bodyScale', scale: 1.25 } },
];

// Presets apply multiple values at once
const ZOI_PRESET_ITEMS = [
  { id: 'zpreset-reset', type: 'reset' },
  // Female
  { id: 'zpreset-0', label: 'Yuna',     emoji: '👩', gender: 'female', apply: { preset: true, hair: 0x1c1318, skin: 0xf5d0b8, iris: 0x4a2a15, top: 0xf5f0eb, bottom: 0x48443e } },
  { id: 'zpreset-1', label: 'Mina',     emoji: '👩', gender: 'female', apply: { preset: true, hair: 0x3d2010, skin: 0xf5deb3, iris: 0x8b6914, top: 0xf0a0b0, bottom: 0x1a1a1a } },
  { id: 'zpreset-2', label: 'Sora',     emoji: '👩', gender: 'female', apply: { preset: true, hair: 0xc4a35a, skin: 0xfde8d0, iris: 0x4682b4, top: 0x87ceeb, bottom: 0x4169e1 } },
  { id: 'zpreset-3', label: 'Hana',     emoji: '👩', gender: 'female', apply: { preset: true, hair: 0x722f37, skin: 0xe8c4a0, iris: 0x2e8b57, top: 0x1a1a1a, bottom: 0x696969 } },
  { id: 'zpreset-4', label: 'Jina',     emoji: '👩', gender: 'female', apply: { preset: true, hair: 0xb76e79, skin: 0xf5d0b8, iris: 0x778899, top: 0xb0a0d0, bottom: 0xf0ece8 } },
  { id: 'zpreset-5', label: 'Arin',     emoji: '👩', gender: 'female', apply: { preset: true, hair: 0x808080, skin: 0xd2a679, iris: 0xdaa520, top: 0x8fbc8f, bottom: 0x556b2f } },
  { id: 'zpreset-6', label: 'Daeun',    emoji: '👩', gender: 'female', apply: { preset: true, hair: 0x1a1a2e, skin: 0xf5deb3, iris: 0x4a2a15, top: 0xf5deb3, bottom: 0xc3b091 } },
  { id: 'zpreset-7', label: 'Chaeyeon', emoji: '👩', gender: 'female', apply: { preset: true, hair: 0x6b2c0f, skin: 0xf5d0b8, iris: 0xb8860b, top: 0x800020, bottom: 0x1a1a1a } },
  // Male
  { id: 'zpreset-8',  label: 'Jiho',    emoji: '👨', gender: 'male', apply: { preset: true, hair: 0x1c1318, skin: 0xf5d0b8, iris: 0x4a2a15, top: 0x1a1a1a, bottom: 0x48443e } },
  { id: 'zpreset-9',  label: 'Taewon',  emoji: '👨', gender: 'male', apply: { preset: true, hair: 0x3d2010, skin: 0xe8c4a0, iris: 0x4a2a15, top: 0x36454f, bottom: 0x1a1a1a } },
  { id: 'zpreset-10', label: 'Minjun',  emoji: '👨', gender: 'male', apply: { preset: true, hair: 0x1a1a2e, skin: 0xf5deb3, iris: 0x8b6914, top: 0xf5f0eb, bottom: 0x4169e1 } },
  { id: 'zpreset-11', label: 'Seojun',  emoji: '👨', gender: 'male', apply: { preset: true, hair: 0x0a0a0a, skin: 0xd2a679, iris: 0x4a2a15, top: 0x808080, bottom: 0x696969 } },
  { id: 'zpreset-12', label: 'Hyunwoo', emoji: '👨', gender: 'male', apply: { preset: true, hair: 0x8b4513, skin: 0xf5d0b8, iris: 0x2e8b57, top: 0x556b2f, bottom: 0xc3b091 } },
  { id: 'zpreset-13', label: 'Dogyun',  emoji: '👨', gender: 'male', apply: { preset: true, hair: 0xc4a35a, skin: 0xfde8d0, iris: 0x778899, top: 0x87ceeb, bottom: 0xf0ece8 } },
];

const STYLE_PRESET_ITEMS = [
  { id: 'spreset-reset', type: 'reset' },
  { id: 'spreset-0', label: 'Casual Chic',  emoji: '👗', apply: { preset: true, hair: 0x3d2010, top: 0xf5f0eb, bottom: 0x4169e1 } },
  { id: 'spreset-1', label: 'Street Cool',  emoji: '👗', apply: { preset: true, hair: 0x1c1318, top: 0x1a1a1a, bottom: 0x48443e } },
  { id: 'spreset-2', label: 'Romantic',      emoji: '👗', apply: { preset: true, hair: 0xc4a35a, top: 0xf0a0b0, bottom: 0xf0ece8 } },
  { id: 'spreset-3', label: 'Office Look',  emoji: '👗', apply: { preset: true, hair: 0x3d2010, top: 0x36454f, bottom: 0x696969 } },
  { id: 'spreset-4', label: 'Sporty',       emoji: '👗', apply: { preset: true, hair: 0x1c1318, top: 0x87ceeb, bottom: 0x1a1a1a } },
  { id: 'spreset-5', label: 'Bohemian',     emoji: '👗', apply: { preset: true, hair: 0xb8860b, top: 0xc19a6b, bottom: 0x8b4513 } },
  { id: 'spreset-6', label: 'Minimal',      emoji: '👗', apply: { preset: true, hair: 0x1a1a2e, top: 0xf5f0eb, bottom: 0xf0ece8 } },
  { id: 'spreset-7', label: 'Dark Mode',    emoji: '👗', apply: { preset: true, hair: 0x0a0a0a, top: 0x1a1a1a, bottom: 0x1a1a1a } },
];

const FACE_PRESET_ITEMS = [
  { id: 'fpreset-reset', type: 'reset' },
  { id: 'fpreset-0', label: 'Natural',     emoji: '😊', apply: { preset: true, hair: 0x1c1318, skin: 0xf5d0b8, iris: 0x4a2a15 } },
  { id: 'fpreset-1', label: 'Warm Tone',   emoji: '😊', apply: { preset: true, hair: 0x8b4513, skin: 0xe8c4a0, iris: 0x8b6914 } },
  { id: 'fpreset-2', label: 'Cool Tone',   emoji: '😊', apply: { preset: true, hair: 0x1a1a2e, skin: 0xfde8d0, iris: 0x4682b4 } },
  { id: 'fpreset-3', label: 'Golden',      emoji: '😊', apply: { preset: true, hair: 0xc4a35a, skin: 0xf5deb3, iris: 0xdaa520 } },
  { id: 'fpreset-4', label: 'Mysterious',  emoji: '😊', apply: { preset: true, hair: 0x0a0a0a, skin: 0xf5d0b8, iris: 0x778899 } },
  { id: 'fpreset-5', label: 'Vivid',       emoji: '😊', apply: { preset: true, hair: 0x722f37, skin: 0xfde8d0, iris: 0x2e8b57 } },
];

const OUTFIT_PRESET_ITEMS = [
  { id: 'opreset-reset', type: 'reset' },
  { id: 'opreset-0', label: 'Basic White+Cargo',  emoji: '👔', apply: { preset: true, top: 0xf5f0eb, bottom: 0x48443e } },
  { id: 'opreset-1', label: 'All Black',          emoji: '👔', apply: { preset: true, top: 0x1a1a1a, bottom: 0x1a1a1a } },
  { id: 'opreset-2', label: 'Denim on Denim',     emoji: '👔', apply: { preset: true, top: 0x4682b4, bottom: 0x4169e1 } },
  { id: 'opreset-3', label: 'Earth Tone',         emoji: '👔', apply: { preset: true, top: 0xc19a6b, bottom: 0x556b2f } },
  { id: 'opreset-4', label: 'Pastel',             emoji: '👔', apply: { preset: true, top: 0xb0a0d0, bottom: 0xf0ece8 } },
  { id: 'opreset-5', label: 'Smart Casual',       emoji: '👔', apply: { preset: true, top: 0x36454f, bottom: 0xc3b091 } },
];

// ===== Tab Data Configuration =====
const TAB_CONFIG = {
  'zoi-presets': {
    title: 'Zoi Presets',
    showProfile: true,
    showLooks: false,
    showFaceLabels: false,
    subCategories: [
      { id: 'all-presets', icon: 'people', label: 'All' },
    ],
    defaultSubCat: 'all-presets',
    subCatData: {
      'all-presets': { subTypes: [], items: ZOI_PRESET_ITEMS },
    },
  },
  'style-preset': {
    title: 'Style Preset',
    showProfile: false,
    showLooks: false,
    showFaceLabels: false,
    subCategories: [
      { id: 'style-all', icon: 'style', label: 'All Styles' },
    ],
    defaultSubCat: 'style-all',
    subCatData: {
      'style-all': { subTypes: [], items: STYLE_PRESET_ITEMS },
    },
  },
  'face': {
    title: 'Face',
    showProfile: false,
    showLooks: false,
    showFaceLabels: true,
    subCategories: [
      { id: 'face-preset', icon: 'auto_awesome', label: 'Face Preset' },
      { id: 'hair', icon: 'content_cut', label: 'Hair' },
      { id: 'skin', icon: 'palette', label: 'Skin' },
      { id: 'eyes', icon: 'visibility', label: 'Eyes' },
    ],
    defaultSubCat: 'face-preset',
    subCatData: {
      'face-preset': { subTypes: [], items: FACE_PRESET_ITEMS },
      'hair': { subTypes: ['Short', 'Medium', 'Long', 'Tied-Up'], toolbarFilter: 'Only with color options', items: HAIR_ITEMS },
      'skin': { subTypes: [], items: SKIN_ITEMS },
      'eyes': { subTypes: [], items: EYE_ITEMS },
    },
  },
  'body': {
    title: 'Body',
    showProfile: false,
    showLooks: false,
    showFaceLabels: false,
    subCategories: [
      { id: 'body-type', icon: 'accessibility_new', label: 'Body Type' },
    ],
    defaultSubCat: 'body-type',
    subCatData: {
      'body-type': { subTypes: ['Slim', 'Average', 'Athletic', 'Curvy'], items: BODY_ITEMS },
    },
  },
  'outfit': {
    title: 'Outfit',
    showProfile: false,
    showLooks: false,
    showFaceLabels: false,
    subCategories: [
      { id: 'outfit-preset', icon: 'dry_cleaning', label: 'Outfit Preset' },
      { id: 'top', icon: 'checkroom', label: 'Top' },
      { id: 'outerwear', icon: 'layers', label: 'Outerwear' },
      { id: 'bottom', icon: 'straighten', label: 'Bottom' },
    ],
    defaultSubCat: 'outfit-preset',
    subCatData: {
      'outfit-preset': { subTypes: [], items: OUTFIT_PRESET_ITEMS },
      'top': { subTypes: ['T-shirt', 'Shirt', 'Blouse', 'Knitwear'], items: TOP_ITEMS },
      'outerwear': { subTypes: ['Jacket', 'Coat', 'Cardigan', 'Hoodie'], items: OUTER_ITEMS },
      'bottom': { subTypes: ['Pants', 'Skirt', 'Shorts'], items: BOTTOM_ITEMS },
    },
  },
  'accessories': {
    title: 'Accessories',
    showProfile: false,
    showLooks: false,
    showFaceLabels: false,
    subCategories: [
      { id: 'glasses', icon: 'visibility', label: 'Glasses / Sunglasses' },
      { id: 'headset', icon: 'headphones', label: 'Headband / Headset' },
    ],
    defaultSubCat: 'glasses',
    subCatData: {
      'glasses': { subTypes: ['Sunglasses', 'Round', 'Square', 'Cat-eye'], items: GLASSES_ITEMS },
      'headset': { subTypes: ['Headphones', 'Headband', 'Hairpin'], items: HEADSET_ITEMS },
    },
  },
};

// ===== State =====
const state = {
  activeTab: 'zoi-presets',
  activeSubCat: 'all-presets',
  activeSubType: 0,
  gender: 'female',
  selectedItems: {
    hair: 'hair-f0',
    top: 'top-0',
    bottom: 'bottom-0',
  },
  cameraTarget: new THREE.Vector3(0, 1.2, 0),
};

// ===== Three.js Setup =====
const canvas = document.getElementById('threeCanvas');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

const scene = new THREE.Scene();

// Background gradient
const bgCanvas = document.createElement('canvas');
bgCanvas.width = 2;
bgCanvas.height = 512;
const bgCtx = bgCanvas.getContext('2d');
const bgGrad = bgCtx.createLinearGradient(0, 0, 0, 512);
bgGrad.addColorStop(0, '#2a2f3a');
bgGrad.addColorStop(0.5, '#1e2230');
bgGrad.addColorStop(1, '#252a35');
bgCtx.fillStyle = bgGrad;
bgCtx.fillRect(0, 0, 2, 512);
const bgTexture = new THREE.CanvasTexture(bgCanvas);
scene.background = bgTexture;

const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
camera.position.set(0, 0.8, 3.5);

const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.5, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 1.0;
controls.maxDistance = 8;
controls.minPolarAngle = 0.1;
controls.maxPolarAngle = Math.PI * 0.9;

// Mouse controls:
// Left click = pan (drag to pan camera)
// Right click = orbit/rotate around character
controls.mouseButtons = {
  LEFT: THREE.MOUSE.PAN,
  MIDDLE: THREE.MOUSE.DOLLY,
  RIGHT: THREE.MOUSE.ROTATE,
};
controls.panSpeed = 0.8;
controls.rotateSpeed = 0.6;
controls.zoomSpeed = 1.2;
controls.update();

// ===== Keyboard Camera Controls =====
const keysPressed = {};
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  keysPressed[e.key.toLowerCase()] = true;

  // F = reset camera to character focus
  if (e.key.toLowerCase() === 'f') {
    const tab = state.activeTab;
    setCameraForTab(tab);
  }
});
document.addEventListener('keyup', (e) => {
  keysPressed[e.key.toLowerCase()] = false;
});

// Keyboard camera update runs in animation loop (see animate())
function updateKeyboardCamera(delta) {
  const panSpeed = 2.0 * delta;
  const rotateSpeed = 1.5 * delta;
  const zoomSpeed = 3.0 * delta;

  // WASD = camera pan
  const panOffset = new THREE.Vector3();
  const right = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  // Get camera right direction (projected onto xz plane)
  camera.getWorldDirection(right);
  right.cross(up).normalize();

  if (keysPressed['a']) panOffset.add(right.clone().multiplyScalar(-panSpeed));
  if (keysPressed['d']) panOffset.add(right.clone().multiplyScalar(panSpeed));
  if (keysPressed['w']) panOffset.y += panSpeed;
  if (keysPressed['s']) panOffset.y -= panSpeed;

  if (panOffset.lengthSq() > 0) {
    camera.position.add(panOffset);
    controls.target.add(panOffset);
  }

  // Z / C = rotate around character center
  if (keysPressed['z']) {
    const offset = camera.position.clone().sub(controls.target);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    spherical.theta -= rotateSpeed;
    offset.setFromSpherical(spherical);
    camera.position.copy(controls.target).add(offset);
  }
  if (keysPressed['c']) {
    const offset = camera.position.clone().sub(controls.target);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    spherical.theta += rotateSpeed;
    offset.setFromSpherical(spherical);
    camera.position.copy(controls.target).add(offset);
  }

  // +/- = zoom
  if (keysPressed['='] || keysPressed['+']) {
    const dir = new THREE.Vector3().subVectors(controls.target, camera.position).normalize();
    camera.position.add(dir.multiplyScalar(zoomSpeed));
  }
  if (keysPressed['-']) {
    const dir = new THREE.Vector3().subVectors(controls.target, camera.position).normalize();
    camera.position.add(dir.multiplyScalar(-zoomSpeed));
  }
}

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.2);
keyLight.position.set(3, 5, 3);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xc8d8ff, 0.4);
fillLight.position.set(-3, 3, -1);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xffffff, 0.3);
rimLight.position.set(0, 3, -3);
scene.add(rimLight);

// No ground plane - background gradient is sufficient

// Character
const characterGroup = new THREE.Group();
// Offset so shoe soles sit on the ground plane (y=0)
// Shoe sole bottom: 0.92 - 0.688 = 0.232 → shift down by 0.232
characterGroup.position.y = -0.232;
scene.add(characterGroup);
let charData = null;

async function initCharacter() {
  charData = await createCharacter(characterGroup, 'bob', 'female');
  // Hide loading overlay
  document.getElementById('loadingOverlay')?.classList.add('hidden');
}

async function rebuildCharacter() {
  document.getElementById('loadingOverlay')?.classList.remove('hidden');
  const hairStyle = state.gender === 'male' ? 'short-crop' : 'bob';
  charData = await createCharacter(characterGroup, hairStyle, state.gender);
  document.getElementById('loadingOverlay')?.classList.add('hidden');
  // Re-apply selected items
  for (const [subCat, itemId] of Object.entries(state.selectedItems)) {
    if (itemId) applyItemToCharacter(itemId);
  }
  // Re-align camera for new gender
  setCameraForTab(state.activeTab);
}

// Idle animation
let time = 0;
let lastFrameTime = performance.now();
function animate() {
  requestAnimationFrame(animate);
  const now = performance.now();
  const delta = Math.min((now - lastFrameTime) / 1000, 0.05);
  lastFrameTime = now;
  time += 0.01;

  // Gentle breathing/idle motion
  characterGroup.position.y = -0.232 + Math.sin(time * 1.5) * 0.005;
  characterGroup.rotation.y = Math.sin(time * 0.5) * 0.02;

  // Keyboard camera
  updateKeyboardCamera(delta);

  controls.update();
  renderer.render(scene, camera);
}

function onResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}
window.addEventListener('resize', onResize);
onResize();
animate();

// ===== Camera presets per tab =====
function setCameraForTab(tab) {
  const isMale = state.gender === 'male';
  // Male model is taller, so camera needs to be higher
  const g = isMale ? 0.25 : 0;
  const targets = {
    'face':         { pos: [0, 1.35 + g, 1.8], target: [0, 1.30 + g, 0] },
    'body':         { pos: [0, 0.85 + g, 3.5], target: [0, 0.75 + g, 0] },
    'outfit':       { pos: [0, 0.85 + g, 3.0], target: [0, 0.75 + g, 0] },
    'accessories':  { pos: [0, 1.25 + g, 2.5], target: [0, 1.20 + g, 0] },
    'zoi-presets':  { pos: [0, 0.85 + g, 3.5], target: [0, 0.75 + g, 0] },
    'style-preset': { pos: [0, 0.85 + g, 3.5], target: [0, 0.75 + g, 0] },
  };
  const preset = targets[tab] || targets['zoi-presets'];
  animateCamera(preset.pos, preset.target);
}

function animateCamera(targetPos, targetLookAt) {
  const startPos = camera.position.clone();
  const startTarget = controls.target.clone();
  const endPos = new THREE.Vector3(...targetPos);
  const endTarget = new THREE.Vector3(...targetLookAt);
  let t = 0;

  function step() {
    t += 0.04;
    if (t > 1) t = 1;
    const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    camera.position.lerpVectors(startPos, endPos, ease);
    controls.target.lerpVectors(startTarget, endTarget, ease);
    controls.update();
    if (t < 1) requestAnimationFrame(step);
  }
  step();
}

// ===== UI Rendering =====
const rightPanel = document.getElementById('rightPanel');
const profilePanel = document.getElementById('profilePanel');
const looksPanel = document.getElementById('looksPanel');
const faceLabels = document.getElementById('faceLabels');

function renderRightPanel() {
  const config = TAB_CONFIG[state.activeTab];
  if (!config) {
    rightPanel.innerHTML = `<div style="padding:24px;color:var(--text-secondary);">Select a tab</div>`;
    return;
  }

  const subCatData = config.subCatData[state.activeSubCat] || {};
  const subTypes = subCatData.subTypes || [];
  // Filter items by gender: show items with no gender, matching gender, or 'unisex'
  const allItems = subCatData.items || [];
  const items = allItems.filter(item =>
    !item.gender || item.gender === state.gender || item.gender === 'unisex'
  );
  const activeSubTypeLabel = subTypes[state.activeSubType] || '';

  rightPanel.innerHTML = `
    <!-- 0차: 메인탭 타이틀 (최상위) -->
    <div class="depth-0-header">
      <div class="depth-0-title">${config.title}</div>
    </div>
    <!-- 1차 서브헤더 -->
    <div class="right-panel-header">
      <h2>${config.subCategories.find(s => s.id === state.activeSubCat)?.label || ''}</h2>
    </div>
    <!-- 1차 + 2차 + 리스트 -->
    <div class="right-panel-body">
      <div class="depth-1-sidebar">
        ${config.subCategories.map(sc => `
          <button class="sub-cat-btn ${sc.id === state.activeSubCat ? 'active' : ''}" data-subcat="${sc.id}">
            <span class="material-icons-outlined">${sc.icon}</span>
            ${sc.label}
          </button>
        `).join('')}
      </div>
      <!-- 2뎁스: sub-type (vertical) -->
      ${subTypes.length > 0 ? `
        <div class="depth-2-sidebar">
          ${subTypes.map((st, i) => `
            <button class="sub-type-btn ${i === state.activeSubType ? 'active' : ''}" data-subtype="${i}">
              ${st}
            </button>
          `).join('')}
        </div>
      ` : ''}
      <!-- 리스트뷰: item grid -->
      <div class="items-area">
        <div class="item-grid">
          ${items.map((item) => {
            if (item.type === 'reset') {
              return `
                <div class="item-card reset-item" data-item-id="${item.id}">
                  <div class="item-preview">
                    <span class="material-icons-outlined">undo</span>
                  </div>
                </div>
              `;
            }
            const isSelected = state.selectedItems[state.activeSubCat] === item.id;
            return `
              <div class="item-card ${isSelected ? 'active' : ''}" data-item-id="${item.id}" title="${item.label || ''}">
                <div class="item-preview">${item.emoji || ''}</div>
                ${item.colors ? `
                  <div class="item-colors">
                    ${item.colors.map(c => `<span class="color-dot" style="background:${c}"></span>`).join('')}
                  </div>
                ` : ''}
                ${item.label ? `<div class="item-label">${item.label}</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;

  // Bind 1뎁스 clicks
  rightPanel.querySelectorAll('.sub-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeSubCat = btn.dataset.subcat;
      state.activeSubType = 0;
      renderRightPanel();
    });
  });

  // Bind 2뎁스 clicks
  rightPanel.querySelectorAll('.sub-type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeSubType = parseInt(btn.dataset.subtype);
      renderRightPanel();
    });
  });

  // Bind item clicks
  rightPanel.querySelectorAll('.item-card').forEach(card => {
    card.addEventListener('click', () => {
      const itemId = card.dataset.itemId;
      if (itemId.endsWith('-reset')) {
        delete state.selectedItems[state.activeSubCat];
        // Hide togglable accessories
        if (state.activeSubCat === 'outerwear') hideOuterwear(characterGroup);
        if (state.activeSubCat === 'glasses') hideGlasses(characterGroup);
        if (state.activeSubCat === 'headset') { hideHeadset(characterGroup); hideRibbon(characterGroup); }
      } else {
        state.selectedItems[state.activeSubCat] = itemId;
      }
      applyItemToCharacter(itemId);
      renderRightPanel();
      renderOutfitBar();
    });
  });
}

function switchTab(tab) {
  state.activeTab = tab;
  const config = TAB_CONFIG[tab];
  if (config) {
    state.activeSubCat = config.defaultSubCat;
    state.activeSubType = 0;
  }

  // Update tab buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });

  // Toggle left panel sections
  const leftPanel = document.getElementById('leftPanel');
  if (config?.showProfile) {
    leftPanel.classList.remove('hidden');
    profilePanel.classList.remove('hidden');
    looksPanel.classList.add('hidden');
  } else if (config?.showLooks) {
    leftPanel.classList.remove('hidden');
    profilePanel.classList.add('hidden');
    looksPanel.classList.remove('hidden');
  } else {
    leftPanel.classList.add('hidden');
    profilePanel.classList.add('hidden');
    looksPanel.classList.add('hidden');
  }

  // Face labels
  faceLabels.classList.toggle('hidden', !config?.showFaceLabels);

  // Camera
  setCameraForTab(tab);

  // Right panel
  renderRightPanel();

  // Outfit bar
  renderOutfitBar();
}

// ===== Apply items to 3D character =====
function findItemById(itemId) {
  for (const tabKey of Object.keys(TAB_CONFIG)) {
    const tab = TAB_CONFIG[tabKey];
    for (const scKey of Object.keys(tab.subCatData || {})) {
      const item = tab.subCatData[scKey].items?.find(it => it.id === itemId);
      if (item) return item;
    }
  }
  return null;
}

const applyFns = {
  hair: (color) => changeHairColor(characterGroup, color),
  top: (color) => changeTopColor(characterGroup, color),
  bottom: (color) => changeBottomColor(characterGroup, color),
  skin: (color) => changeSkinColor(characterGroup, color),
  iris: (color) => changeIrisColor(characterGroup, color),
  shoe: (color) => changeShoeColor(characterGroup, color),
  outerwear: (color) => changeOuterwearColor(characterGroup, color),
  glasses: (color) => showGlasses(characterGroup, color),
  headset: (color) => { hideRibbon(characterGroup); showHeadset(characterGroup, color); },
  ribbon: (color) => { hideHeadset(characterGroup); showRibbon(characterGroup, color); },
  hairstyle: null, // handled specially
  bodyScale: null, // handled specially
};

function applyItemToCharacter(itemId) {
  if (itemId.endsWith('-reset')) {
    changeHairColor(characterGroup, 0x1c1318);
    changeTopColor(characterGroup, 0xf5f0eb);
    changeBottomColor(characterGroup, 0x48443e);
    changeSkinColor(characterGroup, 0xf5d0b8);
    changeIrisColor(characterGroup, 0x4a2a15);
    setHairStyle(characterGroup, state.gender === 'male' ? 'short-crop' : 'bob', 0x1c1318);
    hideOuterwear(characterGroup);
    hideGlasses(characterGroup);
    hideHeadset(characterGroup);
    hideRibbon(characterGroup);
    delete state.selectedItems['outerwear'];
    delete state.selectedItems['glasses'];
    delete state.selectedItems['headset'];
    return;
  }

  const item = findItemById(itemId);
  if (!item?.apply) return;

  if (item.apply.preset) {
    // Preset: apply multiple targets
    if (item.apply.hairStyle) {
      setHairStyle(characterGroup, item.apply.hairStyle, item.apply.hair);
    } else if (item.apply.hair !== undefined) {
      // If preset is gendered, set appropriate default hair style
      const defaultStyle = item.gender === 'male' ? 'short-crop' : 'bob';
      setHairStyle(characterGroup, defaultStyle, item.apply.hair);
    }
    if (item.apply.top !== undefined) applyFns.top(item.apply.top);
    if (item.apply.bottom !== undefined) applyFns.bottom(item.apply.bottom);
    if (item.apply.skin !== undefined) applyFns.skin(item.apply.skin);
    if (item.apply.iris !== undefined) applyFns.iris(item.apply.iris);
    if (item.apply.shoe !== undefined) applyFns.shoe(item.apply.shoe);
  } else if (item.apply.target === 'hairstyle') {
    setHairStyle(characterGroup, item.apply.style, item.apply.color);
  } else if (item.apply.target === 'bodyScale') {
    setBodyScale(characterGroup, item.apply.scale);
  } else if (item.apply.target && item.apply.color !== undefined) {
    // Single target
    const fn = applyFns[item.apply.target];
    if (fn) fn(item.apply.color);
  }
}

// ===== Outfit Bar (착장 바) =====
// Slot definitions for currently equipped items
const OUTFIT_SLOTS = [
  { id: 'hair',        icon: 'content_cut',     label: 'Hair',             tab: 'face',        subCat: 'hair' },
  { id: 'top',         icon: 'checkroom',       label: 'Top',              tab: 'outfit',      subCat: 'top' },
  { id: 'outerwear',   icon: 'layers',          label: 'Outerwear',        tab: 'outfit',      subCat: 'outerwear' },
  { id: 'bottom',      icon: 'straighten',      label: 'Bottom',           tab: 'outfit',      subCat: 'bottom' },
  { id: 'glasses',     icon: 'visibility',      label: 'Glasses',          tab: 'accessories', subCat: 'glasses' },
  { id: 'headset',     icon: 'headphones',      label: 'Headband/Headset', tab: 'accessories', subCat: 'headset' },
];

// Map subCat items to their emoji for display
function getEquippedEmoji(subCat) {
  const itemId = state.selectedItems[subCat];
  if (!itemId) return null;
  // Find the item from config data
  for (const tabKey of Object.keys(TAB_CONFIG)) {
    const tabCfg = TAB_CONFIG[tabKey];
    const subData = tabCfg.subCatData?.[subCat];
    if (subData?.items) {
      const item = subData.items.find(it => it.id === itemId);
      if (item) return item.emoji || null;
    }
  }
  return null;
}

function renderOutfitBar() {
  const outfitBar = document.getElementById('outfitBar');
  if (!outfitBar) return;

  outfitBar.innerHTML = OUTFIT_SLOTS.map(slot => {
    const equipped = state.selectedItems[slot.subCat];
    if (!equipped) return ''; // Hide empty slots
    const emoji = getEquippedEmoji(slot.subCat);
    const isActive = state.activeTab === slot.tab && state.activeSubCat === slot.subCat;

    return `
      <div class="outfit-slot ${isActive ? 'active' : ''}"
           data-slot-tab="${slot.tab}" data-slot-subcat="${slot.subCat}"
           title="${slot.label}">
        ${emoji
          ? `<span class="slot-emoji">${emoji}</span>`
          : `<span class="material-icons-outlined slot-icon">${slot.icon}</span>`
        }
        <span class="slot-label">${slot.label}</span>
      </div>
    `;
  }).join('');

  // Click slot -> navigate to that tab & subcategory
  outfitBar.querySelectorAll('.outfit-slot').forEach(slot => {
    slot.addEventListener('click', () => {
      const tab = slot.dataset.slotTab;
      const subCat = slot.dataset.slotSubcat;
      if (state.activeTab !== tab) {
        switchTab(tab);
      }
      state.activeSubCat = subCat;
      renderRightPanel();
      renderOutfitBar();
    });
  });
}

// ===== Event Bindings =====

// Bottom tabs
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// Look cards
document.querySelectorAll('.look-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.look-card').forEach(c => c.classList.remove('active'));
    card.classList.add('active');
  });
});

// Age group buttons
document.querySelectorAll('.age-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.age-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// Gender buttons - switch gender, rebuild character with new body shape
document.querySelectorAll('.gender-btn').forEach(btn => {
  btn.addEventListener('click', async () => {
    document.querySelectorAll('.gender-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const gender = btn.dataset.gender;
    state.gender = gender === 'male' ? 'male' : 'female';
    // Rebuild character with gender-appropriate body
    await rebuildCharacter();
    // Apply a random preset of the selected gender
    const matchingPresets = ZOI_PRESET_ITEMS.filter(p => p.gender === state.gender);
    if (matchingPresets.length > 0) {
      const preset = matchingPresets[Math.floor(Math.random() * matchingPresets.length)];
      if (preset.apply) {
        applyItemToCharacter(preset.id);
        state.selectedItems['all-presets'] = preset.id;
      }
    }
    renderOutfitBar();
    renderRightPanel();
  });
});

// Face labels click -> switch right panel sub-category
document.querySelectorAll('.face-label').forEach(label => {
  label.addEventListener('click', () => {
    const subCat = label.dataset.subcat;
    if (subCat && state.activeTab === 'face') {
      state.activeSubCat = subCat;
      renderRightPanel();
      renderOutfitBar();
    }
  });
});

// Hide UI toggle
document.querySelector('.btn-hide-ui')?.addEventListener('click', () => {
  const overlay = document.querySelector('.ui-overlay');
  overlay?.classList.toggle('hidden');
});

// Keyboard: U = toggle UI, Esc = show UI if hidden
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  const overlay = document.querySelector('.ui-overlay');
  if (!overlay) return;
  if (e.key === 'u' || e.key === 'U') {
    overlay.classList.toggle('hidden');
  } else if (e.key === 'Escape' && overlay.classList.contains('hidden')) {
    overlay.classList.remove('hidden');
  }
});

// ===== Random Profile Data =====
const RANDOM_DATA = {
  firstNames: ['Yuna', 'Mina', 'Sora', 'Hana', 'Jina', 'Arin', 'Daeun', 'Chaeyeon', 'Minji', 'Nayeon', 'Sooji', 'Yeji', 'Ryujin', 'Lia', 'Yoona'],
  lastNames: ['Kim', 'Lee', 'Park', 'Choi', 'Jung', 'Kang', 'Yoon', 'Jang', 'Lim', 'Han', 'Oh', 'Seo', 'Shin', 'Kwon', 'Song'],
  temperaments: [
    { icon: '🔥', label: 'Passionate' },
    { icon: '🌊', label: 'Calm' },
    { icon: '⚡', label: 'Energetic' },
    { icon: '🌸', label: 'Gentle' },
    { icon: '🎭', label: 'Creative' },
    { icon: '🦊', label: 'Cunning' },
    { icon: '🌙', label: 'Mysterious' },
    { icon: '☀️', label: 'Cheerful' },
    { icon: '🎯', label: 'Focused' },
    { icon: '💎', label: 'Elegant' },
  ],
  ambitions: [
    'Become a world-class chef',
    'Master all musical instruments',
    'Build a tech startup',
    'Travel to every country',
    'Write a bestselling novel',
    'Become a fashion designer',
    'Win an Olympic medal',
    'Create a nature sanctuary',
    'Direct a blockbuster film',
    'Open an art gallery',
  ],
  desiredLives: [
    'A peaceful life in the countryside',
    'A glamorous city lifestyle',
    'A life full of adventure',
    'A cozy life surrounded by books',
    'A life dedicated to helping others',
    'A creative bohemian life',
    'A life of luxury and elegance',
    'A simple, minimalist life',
    'A life at sea, sailing the world',
    'A life in the spotlight',
  ],
};

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function randomizeName() {
  document.getElementById('nameFirst').value = pick(RANDOM_DATA.firstNames);
  document.getElementById('nameLast').value = pick(RANDOM_DATA.lastNames);
}

function randomizeAge() {
  const btns = document.querySelectorAll('.age-btn');
  btns.forEach(b => b.classList.remove('active'));
  pick([...btns]).classList.add('active');
}

function randomizeGender() {
  const btns = document.querySelectorAll('.gender-btn');
  btns.forEach(b => b.classList.remove('active'));
  pick([...btns]).classList.add('active');
}

function randomizeTemperament() {
  const t = pick(RANDOM_DATA.temperaments);
  document.getElementById('temperamentIcon').textContent = t.icon;
  document.getElementById('temperamentText').textContent = t.label;
}

function randomizeAmbition() {
  document.getElementById('ambitionText').textContent = pick(RANDOM_DATA.ambitions);
}

function randomizeDesiredLife() {
  document.getElementById('desiredLifeText').textContent = pick(RANDOM_DATA.desiredLives);
}

// Bind random buttons
document.querySelectorAll('.btn-random').forEach(btn => {
  btn.addEventListener('click', () => {
    const section = btn.dataset.section;
    switch (section) {
      case 'profile':
        // Profile random = fill ALL sections
        randomizeName();
        randomizeAge();
        randomizeGender();
        randomizeTemperament();
        randomizeAmbition();
        randomizeDesiredLife();
        break;
      case 'temperament':
        randomizeTemperament();
        break;
      case 'ambition':
        randomizeAmbition();
        break;
      case 'desired-life':
        randomizeDesiredLife();
        break;
    }
  });
});

// Initialize
switchTab('zoi-presets');

// Async character init
initCharacter().then(() => {
  applyItemToCharacter('hair-f0');
  applyItemToCharacter('top-0');
  applyItemToCharacter('bottom-0');
  renderOutfitBar();
});
