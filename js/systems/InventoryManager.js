import { ITEMS } from "../data/items.js";

const STORAGE_KEY = "ohm-inventory-v1";

export class InventoryManager {
  constructor() {
    this.items = {};
    this.collected = new Set();
    this.used = [];
    this.installed = [];
    this.load();
  }
  get energy() { return this.getQuantity("energy_bolt"); }
  addItem(itemId, quantity = 1) {
    if (!Number.isFinite(quantity) || quantity <= 0) return false;
    this.items[itemId] = this.getQuantity(itemId) + quantity;
    this.save();
    return true;
  }
  removeItem(itemId, quantity = 1) {
    if (!this.hasItem(itemId, quantity)) return false;
    this.items[itemId] -= quantity;
    if (!this.items[itemId]) delete this.items[itemId];
    this.save();
    return true;
  }
  hasItem(itemId, quantity = 1) { return this.getQuantity(itemId) >= quantity; }
  getQuantity(itemId) { return Number(this.items[itemId]) || 0; }
  getItemsByCategory(category) {
    return Object.values(ITEMS).filter(item => item.category === category).map(item => ({ ...item, quantity: this.getQuantity(item.id) }));
  }
  canAfford(cost) { return this.energy >= cost; }
  spendEnergy(cost) { return Number.isFinite(cost) && cost >= 0 && this.removeItem("energy_bolt", cost); }
  useItem(itemId, challengeContext = {}) {
    if (!this.removeItem(itemId, 1)) return false;
    this.used.push({ itemId, challengeId: challengeContext.id || null, participant: challengeContext.participant || "local", at: Date.now() });
    this.save();
    return true;
  }
  markCollected(id) {
    if (this.collected.has(id)) return false;
    this.collected.add(id);
    this.save();
    return true;
  }
  serialize() { return { items: { ...this.items }, collected: [...this.collected], used: [...this.used], installed: [...this.installed] }; }
  deserialize(data = {}) {
    this.items = data.items && typeof data.items === "object" ? { ...data.items } : {};
    this.collected = new Set(Array.isArray(data.collected) ? data.collected : []);
    this.used = Array.isArray(data.used) ? [...data.used] : [];
    this.installed = Array.isArray(data.installed) ? [...data.installed] : [];
    this.save();
  }
  load() { try { const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); if (data) { this.items = data.items || {}; this.collected = new Set(data.collected || []); this.used = data.used || []; this.installed = data.installed || []; } } catch { /* use an empty inventory */ } }
  save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.serialize())); } catch { /* storage can be unavailable */ } }
  reset() { this.items = {}; this.collected.clear(); this.used = []; this.installed = []; this.save(); }
}
