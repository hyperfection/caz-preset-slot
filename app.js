import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createCharacter, changeHairColor, changeTopColor, changeBottomColor, changeShoeColor, changeSkinColor, changeIrisColor, changeOuterwearColor, hideOuterwear, showGlasses, hideGlasses, showHeadset, hideHeadset, showRibbon, hideRibbon, setHairStyle, setBodyScale, swapPart, getAvailableParts, setNHScale, setEyeTransform } from './vrm-character.js';

// ===== Real Item Data =====
const NH = 'models/character-assets/neurohacker/';

// Hair items: each loads a 3D hair model + applies a color
// 'hair+color' target handled specially in applyItemToCharacter
const HAIR_ITEMS = [
  { id: 'hair-reset', type: 'reset' },
  // 3D Hair styles (neurohacker) × color variants
  { id: 'hair-0',  label: 'Hair 1 Black',       emoji: '💇', colors: ['#1c1318'], gender: 'unisex', apply: { target: 'hair+color', path: NH+'head/hair1.vrm', color: 0x1c1318 } },
  { id: 'hair-1',  label: 'Hair 1 Brown',       emoji: '💇', colors: ['#8b4513'], gender: 'unisex', apply: { target: 'hair+color', path: NH+'head/hair1.vrm', color: 0x8b4513 } },
  { id: 'hair-2',  label: 'Hair 2 Black',       emoji: '💇', colors: ['#1c1318'], gender: 'unisex', apply: { target: 'hair+color', path: NH+'head/hair2.vrm', color: 0x1c1318 } },
  { id: 'hair-3',  label: 'Hair 2 Brown',       emoji: '💇', colors: ['#8b4513'], gender: 'unisex', apply: { target: 'hair+color', path: NH+'head/hair2.vrm', color: 0x8b4513 } },
  { id: 'hair-4',  label: 'Hair 3 Black',       emoji: '💇', colors: ['#1c1318'], gender: 'unisex', apply: { target: 'hair+color', path: NH+'head/hair3.vrm', color: 0x1c1318 } },
  { id: 'hair-5',  label: 'Hair 3 Blonde',      emoji: '💇', colors: ['#c4a35a'], gender: 'unisex', apply: { target: 'hair+color', path: NH+'head/hair3.vrm', color: 0xc4a35a } },
  { id: 'hair-6',  label: 'Hair 4 Black',       emoji: '💇', colors: ['#1c1318'], gender: 'unisex', apply: { target: 'hair+color', path: NH+'head/hair4.vrm', color: 0x1c1318 } },
  { id: 'hair-7',  label: 'Hair 4 Wine',        emoji: '💇', colors: ['#722f37'], gender: 'unisex', apply: { target: 'hair+color', path: NH+'head/hair4.vrm', color: 0x722f37 } },
  { id: 'hair-8',  label: 'Hair 5 Black',       emoji: '💇', colors: ['#1c1318'], gender: 'unisex', apply: { target: 'hair+color', path: NH+'head/hair5.vrm', color: 0x1c1318 } },
  { id: 'hair-9',  label: 'Hair 5 Rose Gold',   emoji: '💇', colors: ['#b76e79'], gender: 'unisex', apply: { target: 'hair+color', path: NH+'head/hair5.vrm', color: 0xb76e79 } },
  { id: 'hair-10', label: 'Short Black',        emoji: '💇', colors: ['#1c1318'], gender: 'unisex', apply: { target: 'hair+color', path: NH+'head/hairshort.vrm', color: 0x1c1318 } },
  { id: 'hair-11', label: 'Short Brown',        emoji: '💇', colors: ['#3d2010'], gender: 'unisex', apply: { target: 'hair+color', path: NH+'head/hairshort.vrm', color: 0x3d2010 } },
  { id: 'hair-12', label: 'Short Gray',         emoji: '💇', colors: ['#808080'], gender: 'unisex', apply: { target: 'hair+color', path: NH+'head/short.vrm', color: 0x808080 } },
  { id: 'hair-13', label: 'Short Blonde',       emoji: '💇', colors: ['#c4a35a'], gender: 'unisex', apply: { target: 'hair+color', path: NH+'head/short.vrm', color: 0xc4a35a } },
  { id: 'hair-14', label: 'Braided Black',      emoji: '💇', colors: ['#1c1318'], gender: 'female', apply: { target: 'hair+color', path: NH+'head/braided.vrm', color: 0x1c1318 } },
  { id: 'hair-15', label: 'Braided Brown',      emoji: '💇', colors: ['#8b4513'], gender: 'female', apply: { target: 'hair+color', path: NH+'head/braided.vrm', color: 0x8b4513 } },
  { id: 'hair-16', label: 'Straight Black',     emoji: '💇', colors: ['#1c1318'], gender: 'female', apply: { target: 'hair+color', path: NH+'head/straight.vrm', color: 0x1c1318 } },
  { id: 'hair-17', label: 'Straight Brown',     emoji: '💇', colors: ['#3d2010'], gender: 'female', apply: { target: 'hair+color', path: NH+'head/straight.vrm', color: 0x3d2010 } },
  { id: 'hair-18', label: 'Straight Down Black',emoji: '💇', colors: ['#1c1318'], gender: 'female', apply: { target: 'hair+color', path: NH+'head/straightdown.vrm', color: 0x1c1318 } },
  { id: 'hair-19', label: 'Straight Down Blonde',emoji: '💇', colors: ['#c4a35a'], gender: 'female', apply: { target: 'hair+color', path: NH+'head/straightdown.vrm', color: 0xc4a35a } },
  { id: 'hair-20', label: 'Straight Down Silver',emoji: '💇', colors: ['#c0c0c0'], gender: 'female', apply: { target: 'hair+color', path: NH+'head/straightdown.vrm', color: 0xc0c0c0 } },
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

// Eyes: always uses neurohacker regulareyes.vrm, color variants change iris material
const EYE_VRM = NH + 'eyes/regulareyes.vrm';
const EYE_ITEMS = [
  { id: 'eye-reset', type: 'reset' },
  { id: 'eye-0',  label: 'Dark Brown',  emoji: '👁️', colors: ['#4a2a15'], apply: { target: 'eye+color', color: 0x4a2a15 } },
  { id: 'eye-1',  label: 'Hazel',       emoji: '👁️', colors: ['#8b6914'], apply: { target: 'eye+color', color: 0x8b6914 } },
  { id: 'eye-2',  label: 'Green',       emoji: '👁️', colors: ['#2e8b57'], apply: { target: 'eye+color', color: 0x2e8b57 } },
  { id: 'eye-3',  label: 'Blue',        emoji: '👁️', colors: ['#4682b4'], apply: { target: 'eye+color', color: 0x4682b4 } },
  { id: 'eye-4',  label: 'Gray',        emoji: '👁️', colors: ['#778899'], apply: { target: 'eye+color', color: 0x778899 } },
  { id: 'eye-5',  label: 'Amber',       emoji: '👁️', colors: ['#b8860b'], apply: { target: 'eye+color', color: 0xb8860b } },
  { id: 'eye-6',  label: 'Honey',       emoji: '👁️', colors: ['#daa520'], apply: { target: 'eye+color', color: 0xdaa520 } },
  { id: 'eye-7',  label: 'Violet',      emoji: '👁️', colors: ['#6b3fa0'], apply: { target: 'eye+color', color: 0x6b3fa0 } },
  { id: 'eye-8',  label: 'Teal',        emoji: '👁️', colors: ['#008080'], apply: { target: 'eye+color', color: 0x008080 } },
  { id: 'eye-9',  label: 'Ice Blue',    emoji: '👁️', colors: ['#b0e0e6'], apply: { target: 'eye+color', color: 0xb0e0e6 } },
  { id: 'eye-10', label: 'Emerald',     emoji: '👁️', colors: ['#50c878'], apply: { target: 'eye+color', color: 0x50c878 } },
  { id: 'eye-11', label: 'Ruby',        emoji: '👁️', colors: ['#9b111e'], apply: { target: 'eye+color', color: 0x9b111e } },
  { id: 'eye-12', label: 'Black',       emoji: '👁️', colors: ['#1a1a1a'], apply: { target: 'eye+color', color: 0x1a1a1a } },
];

// ===== OUTFIT TAB ITEMS =====
const TOP_ITEMS = [
  { id: 'top-reset', type: 'reset' },
  // Casual (neurohacker - scaled to fit anata)
  { id: 'top-c0', label: 'Logo Tee',          emoji: '👕', apply: { target: 'part', partKey: 'chest', path: NH+'chest/logotee.vrm', abs: true } },
  { id: 'top-c1', label: 'Simple Shirt',      emoji: '👕', apply: { target: 'part', partKey: 'chest', path: NH+'chest/simpleshirt.vrm', abs: true } },
  { id: 'top-c2', label: 'Sweater',           emoji: '🧶', apply: { target: 'part', partKey: 'chest', path: NH+'chest/sweater.vrm', abs: true } },
  { id: 'top-c3', label: 'Streetwear',        emoji: '👕', apply: { target: 'part', partKey: 'chest', path: NH+'chest/streetware.vrm', abs: true } },
  { id: 'top-c4', label: 'Combat Vest',       emoji: '🦺', apply: { target: 'part', partKey: 'chest', path: NH+'chest/combatvest.vrm', abs: true } },
  { id: 'top-c5', label: 'Fancy Suit',        emoji: '🤵', apply: { target: 'part', partKey: 'chest', path: NH+'chest/fancysuit.vrm', abs: true } },
  { id: 'top-c6', label: 'Dress Jacket',      emoji: '🧥', apply: { target: 'part', partKey: 'chest', path: NH+'chest/dressjacket.vrm', abs: true } },
  { id: 'top-c7', label: 'Full Jacket',       emoji: '🧥', apply: { target: 'part', partKey: 'chest', path: NH+'chest/fulljacket.vrm', abs: true } },
  { id: 'top-c8', label: 'Dress Robe',        emoji: '👘', apply: { target: 'part', partKey: 'chest', path: NH+'chest/dressrobe.vrm', abs: true } },
  { id: 'top-c9', label: 'Slotted Shirt',     emoji: '👕', apply: { target: 'part', partKey: 'chest', path: NH+'chest/slottedshirt.vrm', abs: true } },
  // Fantasy (anata)
  { id: 'top-0', label: 'Shirt',              emoji: '👕', apply: { target: 'part', partKey: 'chest', path: 'Chest/shirt.vrm' } },
  { id: 'top-1', label: 'Robe',               emoji: '👘', apply: { target: 'part', partKey: 'chest', path: 'Chest/robe.vrm' } },
  { id: 'top-2', label: 'Linen Robe',         emoji: '👘', apply: { target: 'part', partKey: 'chest', path: 'Chest/linen_robe.vrm' } },
  { id: 'top-3', label: 'Silk Robe',          emoji: '👘', apply: { target: 'part', partKey: 'chest', path: 'Chest/silk_robe.vrm' } },
  { id: 'top-4', label: 'Leather Armor',      emoji: '🛡️', apply: { target: 'part', partKey: 'chest', path: 'Chest/leather_armor.vrm' } },
  { id: 'top-5', label: 'Hard Leather',       emoji: '🛡️', apply: { target: 'part', partKey: 'chest', path: 'Chest/hard_leather_armor.vrm' } },
  { id: 'top-6', label: 'Studded Leather',    emoji: '🛡️', apply: { target: 'part', partKey: 'chest', path: 'Chest/studded_leather_armor.vrm' } },
  { id: 'top-7', label: 'Chain Mail',         emoji: '🛡️', apply: { target: 'part', partKey: 'chest', path: 'Chest/chain_mail.vrm' } },
  { id: 'top-8', label: 'Ring Mail',          emoji: '🛡️', apply: { target: 'part', partKey: 'chest', path: 'Chest/ring_mail.vrm' } },
  { id: 'top-9', label: 'Plate Mail',         emoji: '🛡️', apply: { target: 'part', partKey: 'chest', path: 'Chest/plate_mail.vrm' } },
  { id: 'top-10', label: 'Divine Robe',       emoji: '✨', apply: { target: 'part', partKey: 'chest', path: 'Chest/divine_robe.vrm' } },
  { id: 'top-11', label: 'Holy Chestplate',   emoji: '✨', apply: { target: 'part', partKey: 'chest', path: 'Chest/holy_chestplate.vrm' } },
  { id: 'top-12', label: 'Ornate Chestplate', emoji: '✨', apply: { target: 'part', partKey: 'chest', path: 'Chest/ornate_chestplate.vrm' } },
  { id: 'top-13', label: 'Demon Husk',        emoji: '👹', apply: { target: 'part', partKey: 'chest', path: 'Chest/demon_husk.vrm' } },
  { id: 'top-14', label: 'Dragonskin',        emoji: '🐉', apply: { target: 'part', partKey: 'chest', path: 'Chest/dragonskin_armor.vrm' } },
];

const BOTTOM_ITEMS = [
  { id: 'bottom-reset', type: 'reset' },
  // Casual (neurohacker)
  { id: 'bot-c0', label: 'Cargo Pants',       emoji: '👖', apply: { target: 'part', partKey: 'legs', path: NH+'legs/cargopants.vrm', abs: true } },
  { id: 'bot-c1', label: 'Tight Jeans',       emoji: '👖', apply: { target: 'part', partKey: 'legs', path: NH+'legs/tightjeans.vrm', abs: true } },
  { id: 'bot-c2', label: 'Street Pants',      emoji: '👖', apply: { target: 'part', partKey: 'legs', path: NH+'legs/streetpants.vrm', abs: true } },
  { id: 'bot-c3', label: 'Suit Pants',        emoji: '👖', apply: { target: 'part', partKey: 'legs', path: NH+'legs/suitpants.vrm', abs: true } },
  { id: 'bot-c4', label: 'Cargo Shorts',      emoji: '🩳', apply: { target: 'part', partKey: 'legs', path: NH+'legs/cargoshorts.vrm', abs: true } },
  { id: 'bot-c5', label: 'Shorts',            emoji: '🩳', apply: { target: 'part', partKey: 'legs', path: NH+'legs/shorts.vrm', abs: true } },
  { id: 'bot-c6', label: 'Working Pants',     emoji: '👖', apply: { target: 'part', partKey: 'legs', path: NH+'legs/workingpants.vrm', abs: true } },
  { id: 'bot-c7', label: 'Rolled Up Pants',   emoji: '👖', apply: { target: 'part', partKey: 'legs', path: NH+'legs/rolleduppants.vrm', abs: true } },
];

const OUTER_ITEMS = [
  { id: 'outer-reset', type: 'reset' },
  { id: 'out-0', label: 'Long Jacket',        emoji: '🧥', apply: { target: 'part', partKey: 'outer', path: NH+'outer/longjacket.vrm', abs: true } },
  { id: 'out-1', label: 'Robe',               emoji: '🧥', apply: { target: 'part', partKey: 'outer', path: NH+'outer/robe.vrm', abs: true } },
];

const SHOES_ITEMS = [
  { id: 'shoes-reset', type: 'reset' },
  // Casual (neurohacker)
  { id: 'sho-c0', label: 'Running Shoes',     emoji: '👟', apply: { target: 'part', partKey: 'feet', path: NH+'foot/runningshoes.vrm', abs: true } },
  { id: 'sho-c1', label: 'Simple Shoes',      emoji: '👟', apply: { target: 'part', partKey: 'feet', path: NH+'foot/simpleshoes.vrm', abs: true } },
  { id: 'sho-c2', label: 'Dress Shoes',       emoji: '👞', apply: { target: 'part', partKey: 'feet', path: NH+'foot/dressshoes.vrm', abs: true } },
  { id: 'sho-c3', label: 'Boots',             emoji: '🥾', apply: { target: 'part', partKey: 'feet', path: NH+'foot/boots.vrm', abs: true } },
  { id: 'sho-c4', label: 'Hiking Boots',      emoji: '🥾', apply: { target: 'part', partKey: 'feet', path: NH+'foot/hikingboots.vrm', abs: true } },
  { id: 'sho-c5', label: 'Tall Boots',        emoji: '🥾', apply: { target: 'part', partKey: 'feet', path: NH+'foot/tallboots.vrm', abs: true } },
  // Fantasy (anata)
  { id: 'sho-0', label: 'Shoes',              emoji: '👟', apply: { target: 'part', partKey: 'shoes', path: 'Shoes/shoes.vrm' } },
  { id: 'sho-1', label: 'Linen Shoes',        emoji: '👟', apply: { target: 'part', partKey: 'shoes', path: 'Shoes/linen_shoes.vrm' } },
  { id: 'sho-2', label: 'Wool Shoes',         emoji: '👟', apply: { target: 'part', partKey: 'shoes', path: 'Shoes/wool_shoes.vrm' } },
  { id: 'sho-3', label: 'Leather Boots',      emoji: '🥾', apply: { target: 'part', partKey: 'shoes', path: 'Shoes/leather_boots.vrm' } },
  { id: 'sho-4', label: 'Hard Leather Boots', emoji: '🥾', apply: { target: 'part', partKey: 'shoes', path: 'Shoes/hard_leather_boots.vrm' } },
  { id: 'sho-5', label: 'Studded Boots',      emoji: '🥾', apply: { target: 'part', partKey: 'shoes', path: 'Shoes/studded_leather_boots.vrm' } },
  { id: 'sho-6', label: 'Heavy Boots',        emoji: '🥾', apply: { target: 'part', partKey: 'shoes', path: 'Shoes/heavy_boots.vrm' } },
  { id: 'sho-7', label: 'Chain Boots',        emoji: '🛡️', apply: { target: 'part', partKey: 'shoes', path: 'Shoes/chain_boots.vrm' } },
  { id: 'sho-8', label: 'Greaves',            emoji: '🛡️', apply: { target: 'part', partKey: 'shoes', path: 'Shoes/greaves.vrm' } },
  { id: 'sho-9', label: 'Ornate Greaves',     emoji: '✨', apply: { target: 'part', partKey: 'shoes', path: 'Shoes/ornate_greaves.vrm' } },
  { id: 'sho-10', label: 'Holy Greaves',      emoji: '✨', apply: { target: 'part', partKey: 'shoes', path: 'Shoes/holy_greaves.vrm' } },
  { id: 'sho-11', label: 'Silk Slippers',     emoji: '🩰', apply: { target: 'part', partKey: 'shoes', path: 'Shoes/silk_slippers.vrm' } },
  { id: 'sho-12', label: 'Divine Slippers',   emoji: '✨', apply: { target: 'part', partKey: 'shoes', path: 'Shoes/divine_slippers.vrm' } },
  { id: 'sho-13', label: 'Demonhide Boots',   emoji: '👹', apply: { target: 'part', partKey: 'shoes', path: 'Shoes/demonhide_boots.vrm' } },
  { id: 'sho-14', label: 'Dragonskin Boots',  emoji: '🐉', apply: { target: 'part', partKey: 'shoes', path: 'Shoes/dragonskin_boots.vrm' } },
];

// ===== ACCESSORY TAB ITEMS =====
const HEAD_ITEMS = [
  { id: 'head-reset', type: 'reset' },
  // Hats & Helms (anata) - uses 'hat' partKey so it doesn't replace hair ('head')
  { id: 'hd-0', label: 'Cap',                 emoji: '🧢', apply: { target: 'part', partKey: 'hat', path: 'Head/cap.vrm' } },
  { id: 'hd-1', label: 'Leather Cap',         emoji: '🧢', apply: { target: 'part', partKey: 'hat', path: 'Head/leather_cap.vrm' } },
  { id: 'hd-2', label: 'War Cap',             emoji: '🧢', apply: { target: 'part', partKey: 'hat', path: 'Head/war_cap.vrm' } },
  { id: 'hd-3', label: 'Hood',                emoji: '🧥', apply: { target: 'part', partKey: 'hat', path: 'Head/hood.vrm' } },
  { id: 'hd-4', label: 'Linen Hood',          emoji: '🧥', apply: { target: 'part', partKey: 'hat', path: 'Head/linen_hood.vrm' } },
  { id: 'hd-5', label: 'Silk Hood',           emoji: '🧥', apply: { target: 'part', partKey: 'hat', path: 'Head/silk_hood.vrm' } },
  { id: 'hd-6', label: 'Divine Hood',         emoji: '✨', apply: { target: 'part', partKey: 'hat', path: 'Head/divine_hood.vrm' } },
  { id: 'hd-7', label: 'Helm',                emoji: '⛑️', apply: { target: 'part', partKey: 'hat', path: 'Head/helm.vrm' } },
  { id: 'hd-8', label: 'Full Helm',           emoji: '⛑️', apply: { target: 'part', partKey: 'hat', path: 'Head/full_helm.vrm' } },
  { id: 'hd-9', label: 'Great Helm',          emoji: '⛑️', apply: { target: 'part', partKey: 'hat', path: 'Head/great_helm.vrm' } },
  { id: 'hd-10', label: 'Ornate Helm',        emoji: '✨', apply: { target: 'part', partKey: 'hat', path: 'Head/ornate_helm.vrm' } },
  { id: 'hd-11', label: 'Ancient Helm',       emoji: '🏛️', apply: { target: 'part', partKey: 'hat', path: 'Head/ancient_helm.vrm' } },
  { id: 'hd-12', label: 'Crown',              emoji: '👑', apply: { target: 'part', partKey: 'hat', path: 'Head/crown.vrm' } },
  { id: 'hd-13', label: "Dragon's Crown",     emoji: '🐉', apply: { target: 'part', partKey: 'hat', path: 'Head/dragons_crown.vrm' } },
  { id: 'hd-14', label: 'Demon Crown',        emoji: '👹', apply: { target: 'part', partKey: 'hat', path: 'Head/demon_crown.vrm' } },
];

const GLOVES_ITEMS = [
  { id: 'gloves-reset', type: 'reset' },
  { id: 'gl-0', label: 'Gloves',              emoji: '🧤', apply: { target: 'part', partKey: 'hands', path: 'Hands/gloves.vrm' } },
  { id: 'gl-1', label: 'Linen Gloves',        emoji: '🧤', apply: { target: 'part', partKey: 'hands', path: 'Hands/linen_gloves.vrm' } },
  { id: 'gl-2', label: 'Leather Gloves',      emoji: '🧤', apply: { target: 'part', partKey: 'hands', path: 'Hands/leather_gloves.vrm' } },
  { id: 'gl-3', label: 'Silk Gloves',         emoji: '🧤', apply: { target: 'part', partKey: 'hands', path: 'Hands/silk_gloves.vrm' } },
  { id: 'gl-4', label: 'Wool Gloves',         emoji: '🧤', apply: { target: 'part', partKey: 'hands', path: 'Hands/wool_gloves.vrm' } },
  { id: 'gl-5', label: 'Heavy Gloves',        emoji: '🧤', apply: { target: 'part', partKey: 'hands', path: 'Hands/heavy_gloves.vrm' } },
  { id: 'gl-6', label: 'Hard Leather',        emoji: '🧤', apply: { target: 'part', partKey: 'hands', path: 'Hands/hard_leather_glove.vrm' } },
  { id: 'gl-7', label: 'Studded Leather',     emoji: '🧤', apply: { target: 'part', partKey: 'hands', path: 'Hands/studded_leather_gloves.vrm' } },
  { id: 'gl-8', label: 'Chain Gloves',        emoji: '🛡️', apply: { target: 'part', partKey: 'hands', path: 'Hands/chain_gloves.vrm' } },
  { id: 'gl-9', label: 'Gauntlets',           emoji: '🛡️', apply: { target: 'part', partKey: 'hands', path: 'Hands/gauntlets.vrm' } },
  { id: 'gl-10', label: 'Ornate Gloves',      emoji: '✨', apply: { target: 'part', partKey: 'hands', path: 'Hands/ornate_gloves.vrm' } },
  { id: 'gl-11', label: 'Holy Gauntlets',     emoji: '✨', apply: { target: 'part', partKey: 'hands', path: 'Hands/holy_gauntlets.vrm' } },
  { id: 'gl-12', label: 'Divine Gloves',      emoji: '✨', apply: { target: 'part', partKey: 'hands', path: 'Hands/divine_gloves.vrm' } },
  { id: 'gl-13', label: 'Demon Hands',        emoji: '👹', apply: { target: 'part', partKey: 'hands', path: 'Hands/demon_hands.vrm' } },
  { id: 'gl-14', label: 'Dragonscale',        emoji: '🐉', apply: { target: 'part', partKey: 'hands', path: 'Hands/dragonscale_gloves.vrm' } },
];

const WEAPON_ITEMS = [
  { id: 'weapon-reset', type: 'reset' },
  { id: 'wp-0', label: 'Short Sword',         emoji: '🗡️', apply: { target: 'part', partKey: 'weapon', path: 'Weapon/short_sword.vrm' } },
  { id: 'wp-1', label: 'Long Sword',          emoji: '⚔️', apply: { target: 'part', partKey: 'weapon', path: 'Weapon/long_sword.vrm' } },
  { id: 'wp-2', label: 'Falchion',            emoji: '⚔️', apply: { target: 'part', partKey: 'weapon', path: 'Weapon/falchion.vrm' } },
  { id: 'wp-3', label: 'Scimitar',            emoji: '⚔️', apply: { target: 'part', partKey: 'weapon', path: 'Weapon/scimitar.vrm' } },
  { id: 'wp-4', label: 'Katana',              emoji: '⚔️', apply: { target: 'part', partKey: 'weapon', path: 'Weapon/katana.vrm' } },
  { id: 'wp-5', label: 'Club',                emoji: '🏏', apply: { target: 'part', partKey: 'weapon', path: 'Weapon/club.vrm' } },
  { id: 'wp-6', label: 'Mace',                emoji: '🔨', apply: { target: 'part', partKey: 'weapon', path: 'Weapon/mace.vrm' } },
  { id: 'wp-7', label: 'Maul',                emoji: '🔨', apply: { target: 'part', partKey: 'weapon', path: 'Weapon/maul.vrm' } },
  { id: 'wp-8', label: 'Warhammer',           emoji: '🔨', apply: { target: 'part', partKey: 'weapon', path: 'Weapon/warhammer.vrm' } },
  { id: 'wp-9', label: 'Quarterstaff',        emoji: '🏑', apply: { target: 'part', partKey: 'weapon', path: 'Weapon/quarterstaff.vrm' } },
  { id: 'wp-10', label: 'Wand',               emoji: '🪄', apply: { target: 'part', partKey: 'weapon', path: 'Weapon/wand.vrm' } },
  { id: 'wp-11', label: 'Bone Wand',          emoji: '🪄', apply: { target: 'part', partKey: 'weapon', path: 'Weapon/bone_wand.vrm' } },
  { id: 'wp-12', label: 'Ghost Wand',         emoji: '🪄', apply: { target: 'part', partKey: 'weapon', path: 'Weapon/ghost_wand.vrm' } },
  { id: 'wp-13', label: 'Grave Wand',         emoji: '🪄', apply: { target: 'part', partKey: 'weapon', path: 'Weapon/grave_wand.vrm' } },
  { id: 'wp-14', label: 'Book',               emoji: '📖', apply: { target: 'part', partKey: 'weapon', path: 'Weapon/book.vrm' } },
  { id: 'wp-15', label: 'Tome',               emoji: '📖', apply: { target: 'part', partKey: 'weapon', path: 'Weapon/tome.vrm' } },
  { id: 'wp-16', label: 'Grimoire',           emoji: '📖', apply: { target: 'part', partKey: 'weapon', path: 'Weapon/grimoire.vrm' } },
  { id: 'wp-17', label: 'Chronicle',          emoji: '📖', apply: { target: 'part', partKey: 'weapon', path: 'Weapon/chronicle.vrm' } },
];

const NECK_ITEMS = [
  { id: 'neck-reset', type: 'reset' },
  { id: 'nk-0', label: 'Necklace',            emoji: '📿', apply: { target: 'part', partKey: 'neck', path: 'Neck/necklace.vrm' } },
  { id: 'nk-1', label: 'Amulet',              emoji: '🔮', apply: { target: 'part', partKey: 'neck', path: 'Neck/amulet.vrm' } },
  { id: 'nk-2', label: 'Pendant',             emoji: '📿', apply: { target: 'part', partKey: 'neck', path: 'Neck/pendant.vrm' } },
];

const GLASSES_ITEMS = [
  { id: 'glasses-reset', type: 'reset' },
  { id: 'glasses-0', label: 'Black Aviator',    emoji: '🕶️', colors: ['#1a1a1a'], apply: { target: 'glasses', color: 0x1a1a1a } },
  { id: 'glasses-1', label: 'Gold Frame',       emoji: '🕶️', colors: ['#daa520'], apply: { target: 'glasses', color: 0xdaa520 } },
  { id: 'glasses-2', label: 'Tortoise Shell',   emoji: '🕶️', colors: ['#8b4513'], apply: { target: 'glasses', color: 0x8b4513 } },
  { id: 'glasses-3', label: 'Silver Round',     emoji: '🕶️', colors: ['#c0c0c0'], apply: { target: 'glasses', color: 0xc0c0c0 } },
];

const HEADSET_ITEMS = [
  { id: 'headset-reset', type: 'reset' },
  { id: 'headset-0', label: 'White Headphones', emoji: '🎧', apply: { target: 'headset', color: 0xf0f0f0 } },
  { id: 'headset-1', label: 'Black Headphones', emoji: '🎧', apply: { target: 'headset', color: 0x1a1a1a } },
  { id: 'headset-2', label: 'Pink Ribbon',      emoji: '🎀', gender: 'female', apply: { target: 'ribbon', color: 0xf0a0b0 } },
  { id: 'headset-3', label: 'Gold Ribbon',      emoji: '🎀', gender: 'female', apply: { target: 'ribbon', color: 0xdaa520 } },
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

// ===== PRESETS =====
// Zoi Preset: profile + face + hair + skin + eyes + outfit (전체 캐릭터)
// Uses part swap IDs: hair-X, top-X, bot-X, sho-X + color values for skin/eyes
const ZOI_PRESET_ITEMS = [
  { id: 'zpreset-reset', type: 'reset' },
  // Female (6)
  { id: 'zp-f0', label: 'Yuna',     emoji: '👩', gender: 'female', apply: { preset: true, skin: 0xf5d0b8, iris: 0x4a2a15, hair: 0x1c1318, top: 0xf5f0eb, bottom: 0x48443e,
    parts: { hair:'hair-0', top:'top-c0', bottom:'bot-c0', shoes:'sho-c3' } } },
  { id: 'zp-f1', label: 'Mina',     emoji: '👩', gender: 'female', apply: { preset: true, skin: 0xfde8d0, iris: 0x4682b4, hair: 0xc4a35a, top: 0x87ceeb, bottom: 0x4169e1,
    parts: { hair:'hair-5', top:'top-c2', bottom:'bot-c1', shoes:'sho-c0' } } },
  { id: 'zp-f2', label: 'Sora',     emoji: '👩', gender: 'female', apply: { preset: true, skin: 0xe8c4a0, iris: 0x2e8b57, hair: 0x722f37, top: 0x1a1a1a, bottom: 0x696969,
    parts: { hair:'hair-7', top:'top-c5', bottom:'bot-c3', shoes:'sho-c2' } } },
  { id: 'zp-f3', label: 'Hana',     emoji: '👩', gender: 'female', apply: { preset: true, skin: 0xf5deb3, iris: 0x8b6914, hair: 0x3d2010, top: 0xf0a0b0, bottom: 0x1a1a1a,
    parts: { hair:'hair-16', top:'top-c8', bottom:'bot-c2', shoes:'sho-c5' } } },
  { id: 'zp-f4', label: 'Jina',     emoji: '👩', gender: 'female', apply: { preset: true, skin: 0xf5d0b8, iris: 0x778899, hair: 0xb76e79, top: 0xb0a0d0, bottom: 0xf0ece8,
    parts: { hair:'hair-9', top:'top-c1', bottom:'bot-c5', shoes:'sho-c1' } } },
  { id: 'zp-f5', label: 'Arin',     emoji: '👩', gender: 'female', apply: { preset: true, skin: 0xd2a679, iris: 0xdaa520, hair: 0x808080, top: 0x8fbc8f, bottom: 0x556b2f,
    parts: { hair:'hair-12', top:'top-c4', bottom:'bot-c6', shoes:'sho-c4' } } },
  // Male (6)
  { id: 'zp-m0', label: 'Jiho',     emoji: '👨', gender: 'male', apply: { preset: true, skin: 0xf5d0b8, iris: 0x4a2a15, hair: 0x1c1318, top: 0x1a1a1a, bottom: 0x48443e,
    parts: { hair:'hair-10', top:'top-c0', bottom:'bot-c0', shoes:'sho-c3' } } },
  { id: 'zp-m1', label: 'Taewon',   emoji: '👨', gender: 'male', apply: { preset: true, skin: 0xe8c4a0, iris: 0x4a2a15, hair: 0x3d2010, top: 0x36454f, bottom: 0x1a1a1a,
    parts: { hair:'hair-11', top:'top-c5', bottom:'bot-c3', shoes:'sho-c2' } } },
  { id: 'zp-m2', label: 'Minjun',   emoji: '👨', gender: 'male', apply: { preset: true, skin: 0xf5deb3, iris: 0x8b6914, hair: 0x1a1a2e, top: 0xf5f0eb, bottom: 0x4169e1,
    parts: { hair:'hair-13', top:'top-c1', bottom:'bot-c1', shoes:'sho-c0' } } },
  { id: 'zp-m3', label: 'Seojun',   emoji: '👨', gender: 'male', apply: { preset: true, skin: 0xd2a679, iris: 0x4a2a15, hair: 0x0a0a0a, top: 0x808080, bottom: 0x696969,
    parts: { hair:'hair-12', top:'top-c9', bottom:'bot-c7', shoes:'sho-c4' } } },
  { id: 'zp-m4', label: 'Hyunwoo',  emoji: '👨', gender: 'male', apply: { preset: true, skin: 0xf5d0b8, iris: 0x2e8b57, hair: 0x8b4513, top: 0x556b2f, bottom: 0xc3b091,
    parts: { hair:'hair-11', top:'top-c7', bottom:'bot-c2', shoes:'sho-c5' } } },
  { id: 'zp-m5', label: 'Dogyun',   emoji: '👨', gender: 'male', apply: { preset: true, skin: 0xfde8d0, iris: 0x778899, hair: 0xc4a35a, top: 0x87ceeb, bottom: 0xf0ece8,
    parts: { hair:'hair-13', top:'top-c2', bottom:'bot-c5', shoes:'sho-c1' } } },
];

// Style Preset: hair + outfit + accessories (스타일 전체)
const STYLE_PRESET_ITEMS = [
  { id: 'spreset-reset', type: 'reset' },
  { id: 'sp-0', label: 'Casual Chic',   emoji: '👗', apply: { preset: true, hair: 0x3d2010,
    parts: { hair:'hair-3', top:'top-c1', bottom:'bot-c1', shoes:'sho-c0' } } },
  { id: 'sp-1', label: 'Street Cool',   emoji: '👗', apply: { preset: true, hair: 0x1c1318,
    parts: { hair:'hair-10', top:'top-c3', bottom:'bot-c0', shoes:'sho-c3' } } },
  { id: 'sp-2', label: 'Formal',        emoji: '👗', apply: { preset: true, hair: 0x3d2010,
    parts: { hair:'hair-1', top:'top-c5', bottom:'bot-c3', shoes:'sho-c2' } } },
  { id: 'sp-3', label: 'Sporty',        emoji: '👗', apply: { preset: true, hair: 0x1c1318,
    parts: { hair:'hair-10', top:'top-c4', bottom:'bot-c4', shoes:'sho-c0' } } },
  { id: 'sp-4', label: 'Romantic',      emoji: '👗', apply: { preset: true, hair: 0xc4a35a,
    parts: { hair:'hair-19', top:'top-c8', bottom:'bot-c5', shoes:'sho-c1' } } },
  { id: 'sp-5', label: 'Dark Mode',     emoji: '👗', apply: { preset: true, hair: 0x0a0a0a,
    parts: { hair:'hair-12', top:'top-c6', bottom:'bot-c2', shoes:'sho-c5' } } },
];

// Face Preset: hair + skin + eyes (얼굴 전체)
const FACE_PRESET_ITEMS = [
  { id: 'fpreset-reset', type: 'reset' },
  { id: 'fp-0', label: 'Natural',      emoji: '😊', apply: { preset: true, skin: 0xf5d0b8, iris: 0x4a2a15, hair: 0x1c1318, parts: { hair:'hair-0' } } },
  { id: 'fp-1', label: 'Warm Tone',    emoji: '😊', apply: { preset: true, skin: 0xe8c4a0, iris: 0x8b6914, hair: 0x8b4513, parts: { hair:'hair-1' } } },
  { id: 'fp-2', label: 'Cool Tone',    emoji: '😊', apply: { preset: true, skin: 0xfde8d0, iris: 0x4682b4, hair: 0x1a1a2e, parts: { hair:'hair-4' } } },
  { id: 'fp-3', label: 'Golden',       emoji: '😊', apply: { preset: true, skin: 0xf5deb3, iris: 0xdaa520, hair: 0xc4a35a, parts: { hair:'hair-5' } } },
  { id: 'fp-4', label: 'Mysterious',   emoji: '😊', apply: { preset: true, skin: 0xf5d0b8, iris: 0x778899, hair: 0x0a0a0a, parts: { hair:'hair-12' } } },
  { id: 'fp-5', label: 'Vivid',        emoji: '😊', apply: { preset: true, skin: 0xfde8d0, iris: 0x2e8b57, hair: 0x722f37, parts: { hair:'hair-7' } } },
];

// Outfit Preset: top + bottom + shoes (의상 조합)
const OUTFIT_PRESET_ITEMS = [
  { id: 'opreset-reset', type: 'reset' },
  { id: 'op-0', label: 'Casual Basic',    emoji: '👔', apply: { preset: true, parts: { top:'top-c0', bottom:'bot-c0', shoes:'sho-c3' } } },
  { id: 'op-1', label: 'All Black',       emoji: '👔', apply: { preset: true, parts: { top:'top-c6', bottom:'bot-c2', shoes:'sho-c5' } } },
  { id: 'op-2', label: 'Smart Casual',    emoji: '👔', apply: { preset: true, parts: { top:'top-c5', bottom:'bot-c3', shoes:'sho-c2' } } },
  { id: 'op-3', label: 'Sporty',          emoji: '👔', apply: { preset: true, parts: { top:'top-c4', bottom:'bot-c4', shoes:'sho-c0' } } },
  { id: 'op-4', label: 'Street Style',    emoji: '👔', apply: { preset: true, parts: { top:'top-c3', bottom:'bot-c7', shoes:'sho-c4' } } },
  { id: 'op-5', label: 'Weekend',         emoji: '👔', apply: { preset: true, parts: { top:'top-c2', bottom:'bot-c5', shoes:'sho-c1' } } },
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
      { id: 'bottom', icon: 'straighten', label: 'Bottom' },
      { id: 'outerwear', icon: 'layers', label: 'Outerwear' },
      { id: 'shoes', icon: 'do_not_step', label: 'Shoes' },
    ],
    defaultSubCat: 'outfit-preset',
    subCatData: {
      'outfit-preset': { subTypes: [], items: OUTFIT_PRESET_ITEMS },
      'top': { subTypes: ['Casual', 'Formal', 'Fantasy'], items: TOP_ITEMS },
      'bottom': { subTypes: ['Pants', 'Shorts', 'Fantasy'], items: BOTTOM_ITEMS },
      'outerwear': { subTypes: [], items: OUTER_ITEMS },
      'shoes': { subTypes: ['Casual', 'Boots', 'Fantasy'], items: SHOES_ITEMS },
    },
  },
  'accessories': {
    title: 'Accessories',
    showProfile: false,
    showLooks: false,
    showFaceLabels: false,
    subCategories: [
      { id: 'head-acc', icon: 'face', label: 'Hair / Hat' },
      { id: 'gloves-acc', icon: 'pan_tool', label: 'Gloves / Gear' },
      { id: 'neck-acc', icon: 'all_inclusive', label: 'Necklace' },
      { id: 'weapon', icon: 'gavel', label: 'Weapon' },
      { id: 'glasses', icon: 'visibility', label: 'Glasses' },
      { id: 'headset', icon: 'headphones', label: 'Headset / Ribbon' },
    ],
    defaultSubCat: 'head-acc',
    subCatData: {
      'head-acc': { subTypes: ['Hair', 'Hat', 'Helm'], items: HEAD_ITEMS },
      'gloves-acc': { subTypes: ['Casual', 'Fantasy'], items: GLOVES_ITEMS },
      'neck-acc': { subTypes: [], items: NECK_ITEMS },
      'weapon': { subTypes: ['Sword', 'Staff', 'Magic'], items: WEAPON_ITEMS },
      'glasses': { subTypes: [], items: GLASSES_ITEMS },
      'headset': { subTypes: [], items: HEADSET_ITEMS },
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
    hair: 'hair-0',       // Hair 1 Black
    eyes: 'eye-0',        // Dark Brown eyes
    skin: 'skin-1',       // Light skin
    top: 'top-c0',        // Logo Tee
    bottom: 'bot-c0',     // Cargo Pants
    shoes: 'sho-c3',      // Boots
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

// ===== Thumbnail Helper =====
function getItemThumbnail(item) {
  if (!item.apply) return null;
  // For part items: .vrm → .png
  if (item.apply.target === 'part' && item.apply.path) {
    if (item.apply.abs) {
      return item.apply.path.replace('.vrm', '.png');
    }
    // Anata parts: thumbnail is in loot/models/ (not anata/) folder
    return 'models/loot-assets/loot/models/' + item.apply.path.replace('.vrm', '.png');
  }
  // For hair+color items: same pattern
  if (item.apply.target === 'hair+color' && item.apply.path) {
    return item.apply.path.replace('.vrm', '.png');
  }
  return null;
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
            const thumb = getItemThumbnail(item);
            return `
              <div class="item-card ${isSelected ? 'active' : ''} ${thumb ? 'has-thumb' : ''}" data-item-id="${item.id}" title="${item.label || ''}">
                ${thumb
                  ? `<img class="item-thumb" src="${thumb}" alt="${item.label || ''}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
                     <div class="item-preview" style="display:none">${item.emoji || ''}</div>`
                  : `<div class="item-preview">${item.emoji || ''}</div>`
                }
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
      updateFaceLabelsActive();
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
        // Hide/remove togglable parts
        if (state.activeSubCat === 'outerwear') { hideOuterwear(characterGroup); swapPart(characterGroup, 'outer', null); }
        if (state.activeSubCat === 'top') swapPart(characterGroup, 'chest', null);
        if (state.activeSubCat === 'bottom') { swapPart(characterGroup, 'waist', null); swapPart(characterGroup, 'legs', null); }
        if (state.activeSubCat === 'shoes') { swapPart(characterGroup, 'shoes', null); swapPart(characterGroup, 'feet', null); }
        if (state.activeSubCat === 'head-acc') swapPart(characterGroup, 'hat', null);
        if (state.activeSubCat === 'gloves-acc') { swapPart(characterGroup, 'hands', null); swapPart(characterGroup, 'accessories', null); }
        if (state.activeSubCat === 'neck-acc') swapPart(characterGroup, 'neck', null);
        if (state.activeSubCat === 'weapon') swapPart(characterGroup, 'weapon', null);
        if (state.activeSubCat === 'eyes') swapPart(characterGroup, 'eyes', null);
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
    leftPanel.classList.remove('collapsed');
    profilePanel.classList.remove('hidden');
    looksPanel.classList.add('hidden');
  } else if (config?.showLooks) {
    leftPanel.classList.remove('collapsed');
    profilePanel.classList.add('hidden');
    looksPanel.classList.remove('hidden');
  } else {
    leftPanel.classList.add('collapsed');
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

  // Situation sidebar visibility
  updateSituationVisibility();
  updateFaceLabelsActive();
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
  part: null, // handled specially - swaps VRM parts
};

async function applyItemToCharacter(itemId) {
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
    // Colors
    if (item.apply.skin !== undefined) applyFns.skin(item.apply.skin);
    if (item.apply.iris !== undefined) {
      // Apply eye color via eye+color logic
      const eyeColor = new THREE.Color(item.apply.iris);
      const darkEye = eyeColor.clone().multiplyScalar(0.6);
      characterGroup.traverse(c => {
        if (c.isMesh && (c.parent?.name === 'part-eyes' || c.userData?.isEyePart)) {
          const mats = Array.isArray(c.material) ? c.material : [c.material];
          mats.forEach(mat => {
            if (mat.color) mat.color.copy(eyeColor);
            if (mat.uniforms?.litFactor) mat.uniforms.litFactor.value.copy(eyeColor);
            if (mat.uniforms?.shadeColorFactor) mat.uniforms.shadeColorFactor.value.copy(darkEye);
            mat.needsUpdate = true;
          });
        }
      });
    }
    if (item.apply.hair !== undefined) changeHairColor(characterGroup, item.apply.hair);

    // Swap VRM parts if specified
    if (item.apply.parts) {
      for (const [slotKey, partItemId] of Object.entries(item.apply.parts)) {
        const partItem = findItemById(partItemId);
        if (partItem?.apply) {
          if (partItem.apply.target === 'part') {
            await swapPart(characterGroup, partItem.apply.partKey, partItem.apply.path, !!partItem.apply.abs);
          } else if (partItem.apply.target === 'hair+color') {
            await swapPart(characterGroup, 'head', partItem.apply.path, true);
            changeHairColor(characterGroup, partItem.apply.color);
          }
          state.selectedItems[slotKey] = partItemId;
        }
      }
      renderOutfitBar();
    }
  } else if (item.apply.target === 'eye+color') {
    // Eyes are always loaded as default part, change color of eye materials
    const eyeColor = new THREE.Color(item.apply.color);
    const darkEye = eyeColor.clone().multiplyScalar(0.6);
    // Find part-eyes scene and change all its mesh materials
    let found = false;
    characterGroup.traverse(c => {
      if (c.name === 'part-eyes') found = true;
    });
    if (!found) {
      await swapPart(characterGroup, 'eyes', EYE_VRM, true);
    }
    characterGroup.traverse(c => {
      if (c.isMesh && c.parent?.name === 'part-eyes' || (c.isMesh && c.userData?.isEyePart)) {
        const mats = Array.isArray(c.material) ? c.material : [c.material];
        mats.forEach(mat => {
          if (mat.color) mat.color.copy(eyeColor);
          if (mat.uniforms?.litFactor) mat.uniforms.litFactor.value.copy(eyeColor);
          if (mat.uniforms?.shadeColorFactor) mat.uniforms.shadeColorFactor.value.copy(darkEye);
          mat.needsUpdate = true;
        });
      }
    });
  } else if (item.apply.target === 'hair+color') {
    // Load 3D hair model + change its color
    await swapPart(characterGroup, 'head', item.apply.path, true);
    changeHairColor(characterGroup, item.apply.color);
  } else if (item.apply.target === 'hairstyle') {
    setHairStyle(characterGroup, item.apply.style, item.apply.color);
  } else if (item.apply.target === 'part') {
    swapPart(characterGroup, item.apply.partKey, item.apply.path, !!item.apply.abs);
    // Show only the relevant transform panel
    if (item.apply.partKey === 'eyes') {
      showEyeSliders();
    } else if (item.apply.abs && item.apply.path?.includes('neurohacker')) {
      showNHSliders();
    }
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
      updateFaceLabelsActive();
      renderRightPanel();
      renderOutfitBar();
    }
  });
});

function updateFaceLabelsActive() {
  document.querySelectorAll('.face-label').forEach(l => {
    l.classList.toggle('active', l.dataset.subcat === state.activeSubCat);
  });
}

// To-do popup
document.getElementById('btnTodo')?.addEventListener('click', () => {
  document.getElementById('todoPopup')?.classList.toggle('hidden');
});
document.getElementById('btnTodoClose')?.addEventListener('click', () => {
  document.getElementById('todoPopup')?.classList.add('hidden');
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

// ===== Situation Style System =====
const SITUATIONS = {
  daily:     { label: '일상', icon: '☀️', slots: [{},{},{},{},{}] },
  formal:    { label: '정장', icon: '👔', slots: [{},{},{},{},{}] },
  party:     { label: '파티', icon: '🎉', slots: [{},{},{},{},{}] },
  school:    { label: '학교', icon: '🎒', slots: [{},{},{},{},{}] },
  sleepwear: { label: '잠옷', icon: '🌙', slots: [{},{},{},{},{}] },
  sports:    { label: '운동', icon: '💪', slots: [{},{},{},{},{}] },
  swim:      { label: '수영', icon: '🏊', slots: [{},{},{},{},{}] },
  summer:    { label: '여름옷', icon: '🌴', slots: [{},{},{},{},{}] },
  winter:    { label: '겨울옷', icon: '❄️', slots: [{},{},{},{},{}] },
};

let activeSituation = 'daily';
let activeSlotIndex = 0;
let showThumbnails = true;

// Tabs that show the situation sidebar
const SITUATION_TABS = ['style-preset', 'face', 'outfit', 'accessories'];

function renderSituationSlots() {
  const slotsEl = document.getElementById('situationSlots');
  if (!slotsEl) return;
  const sit = SITUATIONS[activeSituation];
  if (!sit) return;

  slotsEl.innerHTML = `
    <div class="situation-slot-actions">
      <button class="slot-action-btn" id="btnSlotBookmark" title="대표 설정"><span class="material-icons-outlined">bookmark</span></button>
      <button class="slot-action-btn" id="btnSlotDelete" title="삭제"><span class="material-icons-outlined">delete</span></button>
    </div>
  ` + sit.slots.map((slot, i) => {
    const isActive = i === activeSlotIndex;
    const hasSaved = slot.saved;
    const thumbStyle = hasSaved && showThumbnails ? `background-image:url('${slot.thumbnail}')` : '';
    return `
      <div class="situation-slot ${isActive ? 'active' : ''} ${hasSaved ? 'has-thumbnail' : 'empty'}"
           data-slot-index="${i}" style="${thumbStyle}">
        <span class="slot-num">${i + 1}</span>
        <span class="slot-preview">${hasSaved ? '✓' : '+'}</span>
      </div>
    `;
  }).join('');

  slotsEl.querySelectorAll('.situation-slot').forEach(slot => {
    slot.addEventListener('click', () => {
      activeSlotIndex = parseInt(slot.dataset.slotIndex);
      const sit = SITUATIONS[activeSituation];
      const slotData = sit.slots[activeSlotIndex];
      // If slot has saved items, apply them
      if (slotData.saved) {
        Object.entries(slotData.saved).forEach(([key, itemId]) => {
          state.selectedItems[key] = itemId;
          applyItemToCharacter(itemId);
        });
        renderOutfitBar();
        renderRightPanel();
      }
      renderSituationSlots();
    });
  });

  // Bookmark: mark active slot as primary
  document.getElementById('btnSlotBookmark')?.addEventListener('click', () => {
    const sit = SITUATIONS[activeSituation];
    sit.primarySlot = activeSlotIndex;
    // Save current outfit to this slot
    sit.slots[activeSlotIndex] = { saved: { ...state.selectedItems } };
    renderSituationSlots();
  });

  // Delete: clear active slot
  document.getElementById('btnSlotDelete')?.addEventListener('click', () => {
    const sit = SITUATIONS[activeSituation];
    sit.slots[activeSlotIndex] = {};
    if (sit.primarySlot === activeSlotIndex) delete sit.primarySlot;
    renderSituationSlots();
  });
}

function updateSituationVisibility() {
  const sidebar = document.getElementById('situationSidebar');
  if (!sidebar) return;
  if (SITUATION_TABS.includes(state.activeTab)) {
    sidebar.classList.remove('collapsed');
  } else {
    sidebar.classList.add('collapsed');
  }
}

// Save current outfit to active slot
function saveToActiveSlot() {
  const sit = SITUATIONS[activeSituation];
  if (!sit) return;
  sit.slots[activeSlotIndex] = {
    saved: { ...state.selectedItems },
  };
  renderSituationSlots();
}

// Situation button clicks
document.querySelectorAll('.situation-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.situation-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeSituation = btn.dataset.situation;
    activeSlotIndex = 0;
    renderSituationSlots();
  });
});

// Thumbnail toggle
document.getElementById('btnToggleThumbnails')?.addEventListener('click', () => {
  showThumbnails = !showThumbnails;
  const sidebar = document.getElementById('situationSidebar');
  if (sidebar) sidebar.classList.toggle('no-thumbnails', !showThumbnails);
  const btn = document.getElementById('btnToggleThumbnails');
  if (btn) btn.style.opacity = showThumbnails ? '1' : '0.5';
  renderSituationSlots();
});

// Auto-save when items change - hook into item click
const _origApply = applyItemToCharacter;

// Eye number inputs
const eyeSliderGroup = document.getElementById('eyeSliderGroup');
const eyeInputs = {
  scale: document.getElementById('eyeScaleSlider'),
  x: document.getElementById('eyeOffX'),
  y: document.getElementById('eyeOffY'),
  z: document.getElementById('eyeOffZ'),
};
function updateEyeInputs() {
  const s = parseFloat(eyeInputs.scale.value);
  const x = parseFloat(eyeInputs.x.value);
  const y = parseFloat(eyeInputs.y.value);
  const z = parseFloat(eyeInputs.z.value);
  if (isNaN(s) || isNaN(x) || isNaN(y) || isNaN(z)) return; // skip if any field empty
  setEyeTransform(characterGroup, s, x / 1000, y / 1000, z / 1000);
}
Object.values(eyeInputs).forEach(el => { el?.addEventListener('input', updateEyeInputs); el?.addEventListener('change', updateEyeInputs); el?.addEventListener('keyup', updateEyeInputs); });
function showEyeSliders() { if (eyeSliderGroup) eyeSliderGroup.style.display = 'flex'; }

// NH number inputs
const nhSliderGroup = document.getElementById('nhSliderGroup');
const nhInputs = {
  scale: document.getElementById('nhScaleSlider'),
  x: document.getElementById('nhOffX'),
  y: document.getElementById('nhOffY'),
  z: document.getElementById('nhOffZ'),
};
function updateNHInputs() {
  const s = parseFloat(nhInputs.scale.value);
  const x = parseFloat(nhInputs.x.value);
  const y = parseFloat(nhInputs.y.value);
  const z = parseFloat(nhInputs.z.value);
  if (isNaN(s) || isNaN(x) || isNaN(y) || isNaN(z)) return;
  setNHScale(characterGroup, s, x / 1000, y / 1000, z / 1000);
}
Object.values(nhInputs).forEach(el => { el?.addEventListener('input', updateNHInputs); el?.addEventListener('change', updateNHInputs); el?.addEventListener('keyup', updateNHInputs); });

// Show sliders when neurohacker parts are loaded (outfit/accessories tab)
function showNHSliders() {
  if (nhSliderGroup) nhSliderGroup.style.display = 'flex';
}
function hideNHSliders() {
  if (nhSliderGroup) nhSliderGroup.style.display = 'none';
}

// Initialize
switchTab('zoi-presets');
renderSituationSlots();

// Async character init - apply all default items
initCharacter().then(async () => {
  for (const itemId of Object.values(state.selectedItems)) {
    if (itemId) await applyItemToCharacter(itemId);
  }
  renderOutfitBar();
});
