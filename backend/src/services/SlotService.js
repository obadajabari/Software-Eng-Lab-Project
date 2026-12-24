// Rules for drivers and the parking slots.
const ApiError = require('../errors/ApiError');

const DUPLICATE = 'P2002';
const RAW_QUERY_FAILED = 'P2010';

class SlotService {
  constructor({ slots, policies }) {
    this.slots = slots;
    this.policies = policies;
  }

  async list(user, filters) {
    const slots = await this.slots.findAll(filters);
    return slots.map((slot) => this.#toView(slot, user));
  }

  async findMine(user) {
    const slot = await this.slots.findByOccupant(user.id);
    return slot && this.#toView(slot, user);
  }

  async occupy(user, slotId) {
    if (await this.slots.findByOccupant(user.id)) throw alreadyHolding();

    const slot = await this.#getSlot(slotId);
    if (!this.policies[user.role].canOccupy(slot)) {
      throw new ApiError(403, 'STAFF_ONLY', 'This slot is reserved for staff');
    }

    let taken;
    try {
      taken = await this.slots.occupy(slotId, user.id);
    } catch (error) {
      if (isDuplicate(error)) throw alreadyHolding();
      throw error;
    }
    if (!taken) throw new ApiError(409, 'SLOT_OCCUPIED', 'Slot already occupied');

    return this.#toView(await this.#getSlot(slotId), user);
  }

  async release(user, slotId) {
    await this.#getSlot(slotId);
    if (!(await this.slots.release(slotId, user.id))) {
      throw new ApiError(403, 'NOT_YOUR_SLOT', 'This is not your slot');
    }
    return this.#toView(await this.#getSlot(slotId), user);
  }

  async #getSlot(slotId) {
    const slot = await this.slots.findById(slotId);
    if (!slot) throw new ApiError(404, 'SLOT_NOT_FOUND', 'Slot not found');
    return slot;
  }

  #toView(slot, user) {
    return {
      id: slot.id,
      slotNumber: slot.slotNumber,
      areaId: slot.areaId,
      areaName: slot.area.name,
      designation: slot.designation,
      status: slot.status,
      occupiedByMe: slot.occupiedBy === user.id,
    };
  }
}

function alreadyHolding() {
  return new ApiError(409, 'ALREADY_HOLDING', 'You already occupy a slot');
}

function isDuplicate(error) {
  return error.code === DUPLICATE || (error.code === RAW_QUERY_FAILED && error.meta?.code === '1062');
}

module.exports = SlotService;
