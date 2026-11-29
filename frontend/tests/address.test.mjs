import { TestSuite } from './test-utils.mjs';

/**
 * 6. DELIVERY ADDRESS VALIDATION & FORMATTING TEST SUITE
 */
export function runAddressTests() {
  const suite = new TestSuite('6. Delivery Address Validation & Defaults');
  suite.run();

  const validateAddress = (addr) => {
    if (!addr.recipientName || addr.recipientName.trim().length < 2) {
      return { valid: false, error: 'INVALID_NAME' };
    }
    if (!addr.phoneNumber || !/^0[35789][0-9]{8}$/.test(addr.phoneNumber.replace(/[^0-9]/g, ''))) {
      return { valid: false, error: 'INVALID_PHONE' };
    }
    if (!addr.addressLine || addr.addressLine.trim().length < 5) {
      return { valid: false, error: 'INVALID_ADDRESS' };
    }
    return { valid: true };
  };

  const validAddr = {
    recipientName: 'Nguyen Van An',
    phoneNumber: '0912345678',
    addressLine: '720A Dien Bien Phu, Binh Thanh'
  };
  suite.assert(validateAddress(validAddr).valid, 'Valid address passes validation');

  const invalidName = { ...validAddr, recipientName: 'A' };
  suite.assert(!validateAddress(invalidName).valid, 'Rejects address with recipient name < 2 chars');

  const invalidPhone = { ...validAddr, phoneNumber: '123' };
  suite.assert(!validateAddress(invalidPhone).valid, 'Rejects address with invalid phone number');

  const emptyStreet = { ...validAddr, addressLine: '   ' };
  suite.assert(!validateAddress(emptyStreet).valid, 'Rejects empty street address');

  // Single default address enforcement simulation
  const addresses = [
    { id: 1, isDefault: true },
    { id: 2, isDefault: false },
    { id: 3, isDefault: false }
  ];

  const setDefault = (list, targetId) => {
    return list.map(a => ({ ...a, isDefault: a.id === targetId }));
  };

  const updated = setDefault(addresses, 2);
  suite.assert(updated.find(a => a.id === 2).isDefault, 'Address #2 becomes default');
  suite.assert(!updated.find(a => a.id === 1).isDefault, 'Previous default address #1 is cleared');
  suite.assert(updated.filter(a => a.isDefault).length === 1, 'Exactly one address is marked default');

  suite.printSummary();
  return suite;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const res = runAddressTests();
  if (res.failed > 0) process.exit(1);
}
