// Strategy pattern: one class per role decides which slots that role may occupy.
class StudentPolicy {
  canOccupy(slot) {
    return slot.designation === 'STUDENT';
  }
}

class StaffPolicy {
  canOccupy() {
    return true;
  }
}

module.exports = { StudentPolicy, StaffPolicy };
