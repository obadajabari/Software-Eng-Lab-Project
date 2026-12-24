// Rules for drivers and the parking slots.
class SlotService {
  constructor({ slots }) {
    this.slots = slots;
  }

  async list(user, filters) {
    const slots = await this.slots.findAll(filters);
    return slots.map((slot) => this.#toView(slot, user));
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

module.exports = SlotService;
