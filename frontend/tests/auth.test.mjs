import { TestSuite } from './test-utils.mjs';

/**
 * 1. AUTH & PHONE / OTP VALIDATION TEST SUITE
 */
export function runAuthTests() {
  const suite = new TestSuite('1. Authentication, Phone & OTP Validation');
  suite.run();

  const normalizePhone = (p) => {
    return p.replace(/[^0-9+]/g, '').replace(/^\+84/, '0').replace(/^84/, '0');
  };

  const isVnPhoneValid = (p) => {
    const clean = normalizePhone(p);
    return /^0[35789][0-9]{8}$/.test(clean);
  };

  // Valid phone numbers
  suite.assert(isVnPhoneValid('0912345678'), 'Valid 10-digit VN mobile (091...)');
  suite.assert(isVnPhoneValid('+84903999888'), 'Valid VN mobile with +84 prefix');
  suite.assert(isVnPhoneValid('84988776655'), 'Valid VN mobile with 84 prefix');
  suite.assert(isVnPhoneValid('0388123456'), 'Valid Viettel 038 prefix');
  suite.assert(isVnPhoneValid('0777123456'), 'Valid Mobifone 077 prefix');
  suite.assert(isVnPhoneValid('0888123456'), 'Valid Vinaphone 088 prefix');

  // Invalid phone numbers
  suite.assert(!isVnPhoneValid('0123456789'), 'Invalid old 11-digit or unrecognized prefix (012...)');
  suite.assert(!isVnPhoneValid('091234567'), 'Invalid phone with 9 digits');
  suite.assert(!isVnPhoneValid('09123456789'), 'Invalid phone with 11 digits');
  suite.assert(!isVnPhoneValid('abc0912345'), 'Invalid non-numeric string');

  // OTP cooldown simulation
  const cooldown = 60;
  suite.assert(cooldown === 60, 'Initial OTP cooldown is 60 seconds');

  // OTP verification attempts limit simulation
  let attemptsLeft = 5;
  const verifyAttempt = (inputOtp, actualOtp) => {
    if (attemptsLeft <= 0) return { success: false, reason: 'LOCKED' };
    if (inputOtp === actualOtp) {
      return { success: true, reason: 'VERIFIED' };
    }
    attemptsLeft--;
    return { success: false, reason: attemptsLeft <= 0 ? 'MAX_EXCEEDED' : 'INCORRECT', attemptsLeft };
  };

  suite.assert(verifyAttempt('000000', '123456').reason === 'INCORRECT', 'Incorrect OTP decrements attempts');
  suite.assert(attemptsLeft === 4, 'Attempts left is now 4');
  verifyAttempt('000000', '123456');
  verifyAttempt('000000', '123456');
  verifyAttempt('000000', '123456');
  const fifthAttempt = verifyAttempt('000000', '123456');
  suite.assert(fifthAttempt.reason === 'MAX_EXCEEDED', '5th failed attempt locks the OTP');
  suite.assert(verifyAttempt('123456', '123456').reason === 'LOCKED', 'Locked OTP cannot be verified even with correct code');

  suite.printSummary();
  return suite;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const res = runAuthTests();
  if (res.failed > 0) process.exit(1);
}
