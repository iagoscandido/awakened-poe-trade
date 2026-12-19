import { ItemInfluence, ItemCategory } from '@/parser'
import { stat } from '@/assets/data'

export const CATEGORY_TO_TRADE_ID = new Map([
  [ItemCategory.Map, 'map'],
  [ItemCategory.AbyssJewel, 'jewel.abyss'],
  [ItemCategory.Amulet, 'accessory.amulet'],
  [ItemCategory.Belt, 'accessory.belt'],
  [ItemCategory.BodyArmour, 'armour.chest'],
  [ItemCategory.Boots, 'armour.boots'],
  [ItemCategory.Bow, 'weapon.bow'],
  [ItemCategory.Claw, 'weapon.claw'],
  [ItemCategory.Dagger, 'weapon.dagger'],
  [ItemCategory.FishingRod, 'weapon.rod'],
  [ItemCategory.Flask, 'flask'],
  [ItemCategory.Gloves, 'armour.gloves'],
  [ItemCategory.Helmet, 'armour.helmet'],
  [ItemCategory.Jewel, 'jewel'],
  [ItemCategory.OneHandedAxe, 'weapon.oneaxe'],
  [ItemCategory.OneHandedMace, 'weapon.onemace'],
  [ItemCategory.OneHandedSword, 'weapon.onesword'],
  [ItemCategory.Quiver, 'armour.quiver'],
  [ItemCategory.Ring, 'accessory.ring'],
  [ItemCategory.RuneDagger, 'weapon.runedagger'],
  [ItemCategory.Sceptre, 'weapon.sceptre'],
  [ItemCategory.Shield, 'armour.shield'],
  [ItemCategory.Staff, 'weapon.staff'],
  [ItemCategory.TwoHandedAxe, 'weapon.twoaxe'],
  [ItemCategory.TwoHandedMace, 'weapon.twomace'],
  [ItemCategory.TwoHandedSword, 'weapon.twosword'],
  [ItemCategory.Wand, 'weapon.wand'],
  [ItemCategory.Warstaff, 'weapon.warstaff'],
  [ItemCategory.ClusterJewel, 'jewel.cluster'],
  [ItemCategory.HeistBlueprint, 'heistmission.blueprint'],
  [ItemCategory.HeistContract, 'heistmission.contract'],
  [ItemCategory.HeistTool, 'heistequipment.heisttool'],
  [ItemCategory.HeistBrooch, 'heistequipment.heistreward'],
  [ItemCategory.HeistGear, 'heistequipment.heistweapon'],
  [ItemCategory.HeistCloak, 'heistequipment.heistutility'],
  [ItemCategory.Trinket, 'accessory.trinket'],
  [ItemCategory.SanctumRelic, 'sanctum.relic'],
  [ItemCategory.Tincture, 'tincture'],
  [ItemCategory.Charm, 'azmeri.charm'],
  [ItemCategory.Idol, 'idol'],
  [ItemCategory.Graft, 'graft'],
  [ItemCategory.Chart, 'chart'],
  [ItemCategory.HeadViscera, 'viscera.head'],
  [ItemCategory.TorsoViscera, 'viscera.body'],
  [ItemCategory.LowerLimbViscera, 'viscera.leg'],
  [ItemCategory.UpperLimbViscera, 'viscera.arm'],
  // Path of Exile 2 categories
  [ItemCategory.Crossbow, 'weapon.crossbow'],
  [ItemCategory.Focus, 'armour.focus'],
  [ItemCategory.Quarterstaff, 'weapon.warstaff'],
  [ItemCategory.Spear, 'weapon.spear'],
  [ItemCategory.Flail, 'weapon.flail'],
  [ItemCategory.Buckler, 'armour.buckler'],
  [ItemCategory.Waystone, 'map.waystone'],
  [ItemCategory.Tablet, 'map.tablet'],
  [ItemCategory.Socketable, 'currency.rune'],
  [ItemCategory.Omen, 'currency.omen'],
  [ItemCategory.SoulCore, 'currency.soulcore'],
  [ItemCategory.Poe2OneHandAxe, 'weapon.oneaxe'],
  [ItemCategory.Poe2OneHandMace, 'weapon.onemace'],
  [ItemCategory.Poe2OneHandSword, 'weapon.onesword'],
  [ItemCategory.Poe2TwoHandAxe, 'weapon.twoaxe'],
  [ItemCategory.Poe2TwoHandMace, 'weapon.twomace'],
  [ItemCategory.Poe2TwoHandSword, 'weapon.twosword'],
  [ItemCategory.CrestShield, 'armour.shield'],
  [ItemCategory.Targe, 'armour.shield']
])

export const TOTAL_MODS_TEXT = {
  CRAFTED_MODIFIERS: [
    stat('# Crafted Modifiers'),
    stat('# Crafted Prefix Modifiers'),
    stat('# Crafted Suffix Modifiers')
  ],
  EMPTY_MODIFIERS: [
    stat('# Empty Modifiers'),
    stat('# Empty Prefix Modifiers'),
    stat('# Empty Suffix Modifiers')
  ],
  TOTAL_MODIFIERS: [
    stat('# Modifiers'),
    stat('# Prefix Modifiers'),
    stat('# Suffix Modifiers')
  ]
}

export const INFLUENCE_PSEUDO_TEXT = {
  [ItemInfluence.Shaper]: stat('Has Shaper Influence'),
  [ItemInfluence.Crusader]: stat('Has Crusader Influence'),
  [ItemInfluence.Hunter]: stat('Has Hunter Influence'),
  [ItemInfluence.Elder]: stat('Has Elder Influence'),
  [ItemInfluence.Redeemer]: stat('Has Redeemer Influence'),
  [ItemInfluence.Warlord]: stat('Has Warlord Influence')
}
