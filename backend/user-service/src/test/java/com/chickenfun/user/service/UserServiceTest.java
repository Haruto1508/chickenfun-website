package com.chickenfun.user.service;

import com.chickenfun.user.dto.CreateStaffAccountRequestDto;
import com.chickenfun.user.dto.GoogleAuthRequestDto;
import com.chickenfun.user.dto.StaffLoginRequestDto;
import com.chickenfun.user.dto.UpdatePointsRequestDto;
import com.chickenfun.user.dto.UpdateStaffRoleRequestDto;
import com.chickenfun.user.dto.UserResponseDto;
import com.chickenfun.user.dto.VerifyOtpRequestDto;
import com.chickenfun.user.entity.User;
import com.chickenfun.user.exception.AppException;
import com.chickenfun.user.exception.ErrorCode;
import com.chickenfun.user.repository.UserRepository;
import com.chickenfun.user.service.impl.UserServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * ==============================================================================
 * 🍗 CHICKENFUN - UNIT TEST CHO USER SERVICE VỚI MOCKITO
 * ==============================================================================
 * Mục đích:
 * 1. Kiểm tra đăng nhập / đăng ký qua Google OAuth2.
 * 2. Kiểm tra đăng ký qua SĐT + Xác thực mã OTP.
 * 3. Kiểm tra tự động tặng 5.000 điểm chào mừng (Welcome Bonus) cho tài khoản mới.
 * 4. Kiểm tra logic nạp / trừ điểm tích lũy trong ví thành viên.
 * 5. Bắt lỗi khi khách hàng tiêu điểm vượt quá số dư trong ví.
 * 6. Kiểm tra cập nhật thông tin Profile cá nhân.
 * ==============================================================================
 */
@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    // @Mock: Giả lập UserRepository (thao tác với bảng users)
    @Mock
    private UserRepository userRepository;

    // @Mock: Giả lập OtpService (gửi và kiểm tra mã OTP SMS)
    @Mock
    private OtpService otpService;

    @Mock
    private GoogleTokenVerifierService googleTokenVerifierService;

    @Spy
    private PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    // @InjectMocks: Tiêm các mock trên vào UserServiceImpl
    @InjectMocks
    private UserServiceImpl userService;

    private User existingUser;

    @BeforeEach
    void setUp() {
        existingUser = User.builder()
                .id(1L)
                .publicId("usr_an_nguyen_98")
                .email("nguyen.van.an@gmail.com")
                .name("Nguyen Van An")
                .phone("0912345678")
                .points(15000) // Đang có 15.000 điểm
                .role("CUSTOMER")
                .build();
    }

    @Test
    @DisplayName("1. Đăng nhập Google tài khoản đã có sẵn -> Cập nhật thông tin và trả về User")
    void testLoginWithGoogle_ExistingUser() {
        // [ARRANGE]: User đã tồn tại trong DB với email nguyen.van.an@gmail.com
        GoogleAuthRequestDto request = GoogleAuthRequestDto.builder()
                .email("nguyen.van.an@gmail.com")
                .name("Nguyen Van An (Mới)")
                .googleId("google_12345")
                .build();

        when(userRepository.findByEmailIgnoreCase("nguyen.van.an@gmail.com"))
                .thenReturn(Optional.of(existingUser));
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        // [ACT]: Gọi đăng nhập Google
        UserResponseDto res = userService.loginWithGoogle(request);

        // [ASSERT]: Tên và Google ID phải được cập nhật
        assertNotNull(res);
        assertEquals("Nguyen Van An (Mới)", res.getName());
        assertEquals("google_12345", existingUser.getGoogleId());
    }

    @Test
    @DisplayName("2. Đăng ký tài khoản mới qua Google -> Tự động tặng 5.000 điểm chào mừng")
    void testLoginWithGoogle_NewUser() {
        // [ARRANGE]: Email lan.tran@gmail.com chưa từng có trong DB
        GoogleAuthRequestDto request = GoogleAuthRequestDto.builder()
                .email("lan.tran@gmail.com")
                .name("Tran Hoang Lan")
                .build();

        when(userRepository.findByEmailIgnoreCase("lan.tran@gmail.com")).thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        // [ACT]: Đăng ký người dùng mới
        UserResponseDto res = userService.loginWithGoogle(request);

        // [ASSERT]: Người dùng mới nhận được 5.000 điểm chào mừng
        assertNotNull(res);
        assertEquals("lan.tran@gmail.com", res.getEmail());
        assertEquals("Tran Hoang Lan", res.getName());
        assertEquals(5000, res.getPoints(), "Tài khoản mới phải được tặng ngay 5.000 điểm chào mừng");
        assertEquals("CUSTOMER", res.getRole());
    }

    @Test
    @DisplayName("3. Xác thực OTP đăng ký người dùng mới và tặng 5.000 điểm")
    void testVerifyOtpAndRegister_NewUser() {
        VerifyOtpRequestDto request = VerifyOtpRequestDto.builder()
                .phone("0988776655")
                .otp("123456")
                .name("Trần Văn B")
                .build();

        // [ARRANGE]: Giả lập OTP hợp lệ trả về SĐT đã xác thực
        when(otpService.verifyOtp(request)).thenReturn("0988776655");
        when(userRepository.findByPhone("0988776655")).thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        // [ACT]: Xác thực OTP và đăng ký
        UserResponseDto res = userService.verifyOtpAndLoginOrRegister(request);

        // [ASSERT]: Tạo user mới thành công với 5.000 điểm
        assertNotNull(res);
        assertEquals("0988776655", res.getPhone());
        assertEquals("Trần Văn B", res.getName());
        assertEquals(5000, res.getPoints());
    }

    @Test
    @DisplayName("3b. Đăng ký qua OTP nhưng SĐT đã tồn tại -> Ném lỗi USER_ALREADY_EXISTS")
    void testSendOtp_Register_ThrowsWhenUserAlreadyExists() {
        com.chickenfun.user.dto.SendOtpRequestDto request = com.chickenfun.user.dto.SendOtpRequestDto.builder()
                .phone("0912345678")
                .type("REGISTER")
                .build();

        when(otpService.normalizePhone("0912345678")).thenReturn("0912345678");
        when(userRepository.findByPhone("0912345678")).thenReturn(Optional.of(existingUser));

        AppException ex = assertThrows(AppException.class, () -> userService.sendOtp(request));
        assertEquals(ErrorCode.USER_ALREADY_EXISTS, ex.getErrorCode());
        verify(otpService, never()).sendOtp(any());
    }

    @Test
    @DisplayName("3c. Đăng nhập qua OTP nhưng SĐT chưa đăng ký -> Ném lỗi USER_NOT_REGISTERED")
    void testSendOtp_Login_ThrowsWhenUserNotRegistered() {
        com.chickenfun.user.dto.SendOtpRequestDto request = com.chickenfun.user.dto.SendOtpRequestDto.builder()
                .phone("0999000111")
                .type("LOGIN")
                .build();

        when(otpService.normalizePhone("0999000111")).thenReturn("0999000111");
        when(userRepository.findByPhone("0999000111")).thenReturn(Optional.empty());

        AppException ex = assertThrows(AppException.class, () -> userService.sendOtp(request));
        assertEquals(ErrorCode.USER_NOT_REGISTERED, ex.getErrorCode());
        verify(otpService, never()).sendOtp(any());
    }

    @Test
    @DisplayName("4. Cộng / Trừ điểm tích lũy thành công")
    void testUpdatePoints_Success() {
        when(userRepository.findByPublicId("usr_an_nguyen_98")).thenReturn(Optional.of(existingUser));
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        // 1. Cộng 5.000 điểm (15.000 + 5.000 = 20.000 điểm)
        UserResponseDto added = userService.updatePoints("usr_an_nguyen_98", 
                UpdatePointsRequestDto.builder().pointsDelta(5000).build());
        assertEquals(20000, added.getPoints(), "15.000 + 5.000 phải bằng 20.000");

        // 2. Trừ 10.000 điểm (20.000 - 10.000 = 10.000 điểm)
        UserResponseDto deducted = userService.updatePoints("usr_an_nguyen_98", 
                UpdatePointsRequestDto.builder().pointsDelta(-10000).build());
        assertEquals(10000, deducted.getPoints(), "20.000 - 10.000 phải bằng 10.000");
    }

    @Test
    @DisplayName("5. Bắt lỗi khi trừ điểm vượt quá số dư ví (USER_POINTS_INSUFFICIENT)")
    void testUpdatePoints_Insufficient() {
        // [ARRANGE]: User hiện chỉ có 15.000 điểm trong ví
        when(userRepository.findByPublicId("usr_an_nguyen_98")).thenReturn(Optional.of(existingUser));

        // [ACT & ASSERT]: Yêu cầu trừ 20.000 điểm (> 15.000) -> Phải ném ngoại lệ
        UpdatePointsRequestDto req = UpdatePointsRequestDto.builder().pointsDelta(-20000).build();

        AppException ex = assertThrows(AppException.class, () -> userService.updatePoints("usr_an_nguyen_98", req));
        assertEquals(ErrorCode.USER_POINTS_INSUFFICIENT, ex.getErrorCode(), "Phải báo lỗi USER_POINTS_INSUFFICIENT");
    }

    @Test
    @DisplayName("6. Cập nhật thông tin Profile cá nhân thành công")
    void testUpdateProfile() {
        when(userRepository.findByPublicId("usr_an_nguyen_98")).thenReturn(Optional.of(existingUser));
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        UserResponseDto updateReq = UserResponseDto.builder()
                .name("Nguyen Van An (Updated)")
                .phone("0999888777")
                .address("Toa Landmark 81")
                .build();

        UserResponseDto updated = userService.updateProfile("usr_an_nguyen_98", updateReq);

        assertEquals("Nguyen Van An (Updated)", updated.getName());
        assertEquals("0999888777", updated.getPhone());
        assertEquals("Toa Landmark 81", updated.getAddress());
    }

    @Test
    @DisplayName("7. Kiểm tra PageResponse khởi tạo chuẩn với status 200 và dữ liệu phân trang")
    void testPageResponse_Structure() {
        com.chickenfun.user.dto.PageResponse<String> emptyResponse = com.chickenfun.user.dto.PageResponse.empty(200, "Success");
        assertNotNull(emptyResponse);
        assertEquals(200, emptyResponse.getStatus());
        assertEquals("Success", emptyResponse.getMessage());
        assertTrue(emptyResponse.getContent().isEmpty());
        assertEquals(0, emptyResponse.getTotalElements());
        assertEquals(1, emptyResponse.getPageNumber());
    }

    @Test
    @DisplayName("8. Đăng nhập phân hệ nội bộ thành công khi đúng email, mật khẩu và role")
    void testLoginWithPassword_Success() {
        User admin = User.builder()
                .id(2L)
                .publicId("usr_admin_master")
                .email("admin@chickenfun.vn")
                .name("Admin")
                .role("ADMIN")
                .passwordHash(passwordEncoder.encode("Admin@123"))
                .build();
        when(userRepository.findByEmailIgnoreCase("admin@chickenfun.vn")).thenReturn(Optional.of(admin));

        StaffLoginRequestDto req = StaffLoginRequestDto.builder()
                .email("admin@chickenfun.vn")
                .password("Admin@123")
                .requiredRole("ADMIN")
                .build();

        UserResponseDto res = userService.loginWithPassword(req);
        assertEquals("ADMIN", res.getRole());
        assertEquals("usr_admin_master", res.getPublicId());
    }

    @Test
    @DisplayName("9. Đăng nhập phân hệ nội bộ sai mật khẩu -> Ném lỗi INVALID_CREDENTIALS")
    void testLoginWithPassword_InvalidPassword() {
        User seller = User.builder()
                .id(3L)
                .publicId("usr_seller_pos_01")
                .email("seller@chickenfun.vn")
                .role("SELLER")
                .passwordHash(passwordEncoder.encode("Seller@123"))
                .build();
        when(userRepository.findByEmailIgnoreCase("seller@chickenfun.vn")).thenReturn(Optional.of(seller));

        StaffLoginRequestDto req = StaffLoginRequestDto.builder()
                .email("seller@chickenfun.vn")
                .password("WrongPass")
                .requiredRole("SELLER")
                .build();

        AppException ex = assertThrows(AppException.class, () -> userService.loginWithPassword(req));
        assertEquals(ErrorCode.INVALID_CREDENTIALS, ex.getErrorCode());
    }

    @Test
    @DisplayName("10. Đăng nhập phân hệ khác role -> Ném lỗi ROLE_ACCESS_DENIED")
    void testLoginWithPassword_WrongRole() {
        User accountant = User.builder()
                .id(4L)
                .publicId("usr_accountant_01")
                .email("accountant@chickenfun.vn")
                .role("ACCOUNTANT")
                .passwordHash(passwordEncoder.encode("Accountant@123"))
                .build();
        when(userRepository.findByEmailIgnoreCase("accountant@chickenfun.vn")).thenReturn(Optional.of(accountant));

        StaffLoginRequestDto req = StaffLoginRequestDto.builder()
                .email("accountant@chickenfun.vn")
                .password("Accountant@123")
                .requiredRole("ADMIN")
                .build();

        AppException ex = assertThrows(AppException.class, () -> userService.loginWithPassword(req));
        assertEquals(ErrorCode.ROLE_ACCESS_DENIED, ex.getErrorCode());
    }

    @Test
    @DisplayName("11. Tài khoản nội bộ không được đăng nhập qua Google bypass")
    void testLoginWithGoogle_StaffAccountBlocked() {
        User admin = User.builder()
                .id(2L)
                .publicId("usr_admin_master")
                .email("admin@chickenfun.vn")
                .role("ADMIN")
                .build();
        when(userRepository.findByEmailIgnoreCase("admin@chickenfun.vn")).thenReturn(Optional.of(admin));

        GoogleAuthRequestDto req = GoogleAuthRequestDto.builder()
                .email("admin@chickenfun.vn")
                .name("Fake Admin")
                .build();

        AppException ex = assertThrows(AppException.class, () -> userService.loginWithGoogle(req));
        assertEquals(ErrorCode.ROLE_ACCESS_DENIED, ex.getErrorCode());
    }

    @Test
    @DisplayName("12. Admin tạo tài khoản phân hệ cho Nhân viên / Kế toán thành công")
    void testCreateStaffAccount_Success() {
        CreateStaffAccountRequestDto req = CreateStaffAccountRequestDto.builder()
                .email("letan.new@chickenfun.vn")
                .name("Trần Lễ Tân")
                .password("Staff@123")
                .phone("0901112223")
                .role("seller")
                .build();

        when(userRepository.findByEmailIgnoreCase("letan.new@chickenfun.vn")).thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        UserResponseDto created = userService.createStaffAccount(req);
        assertEquals("letan.new@chickenfun.vn", created.getEmail());
        assertEquals("SELLER", created.getRole());
        assertEquals("Trần Lễ Tân", created.getName());
        assertTrue(created.getPublicId().startsWith("usr_seller_"));
    }

    @Test
    @DisplayName("13. Tạo tài khoản thất bại khi email trùng hoặc role không hợp lệ")
    void testCreateStaffAccount_DuplicateOrInvalidRole() {
        CreateStaffAccountRequestDto dupReq = CreateStaffAccountRequestDto.builder()
                .email("admin@chickenfun.vn")
                .name("Duplicate")
                .password("Secret@123")
                .role("ACCOUNTANT")
                .build();
        when(userRepository.findByEmailIgnoreCase("admin@chickenfun.vn")).thenReturn(Optional.of(existingUser));

        AppException dupEx = assertThrows(AppException.class, () -> userService.createStaffAccount(dupReq));
        assertEquals(ErrorCode.EMAIL_ALREADY_EXISTS, dupEx.getErrorCode());

        CreateStaffAccountRequestDto badRoleReq = CreateStaffAccountRequestDto.builder()
                .email("someone@chickenfun.vn")
                .name("Someone")
                .password("Secret@123")
                .role("CUSTOMER")
                .build();
        when(userRepository.findByEmailIgnoreCase("someone@chickenfun.vn")).thenReturn(Optional.empty());

        AppException roleEx = assertThrows(AppException.class, () -> userService.createStaffAccount(badRoleReq));
        assertEquals(ErrorCode.INVALID_STAFF_ROLE, roleEx.getErrorCode());
    }

    @Test
    @DisplayName("14. Admin cập nhật quyền phân hệ cho tài khoản nhân sự")
    void testUpdateStaffRole_Success() {
        User staff = User.builder()
                .id(10L)
                .publicId("usr_seller_abc")
                .email("staff@chickenfun.vn")
                .role("SELLER")
                .build();
        when(userRepository.findByPublicId("usr_seller_abc")).thenReturn(Optional.of(staff));
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        UserResponseDto updated = userService.updateStaffRole(
                "usr_seller_abc",
                UpdateStaffRoleRequestDto.builder().role("ACCOUNTANT").build()
        );
        assertEquals("ACCOUNTANT", updated.getRole());
    }

    @Test
    @DisplayName("15. Đăng ký Google qua ID Token hợp lệ -> Tạo tài khoản mới với 5.000 điểm thưởng")
    void testLoginWithGoogle_IdTokenRegisterSuccess() {
        when(googleTokenVerifierService.verifyIdToken("valid-google-jwt")).thenReturn(
                GoogleTokenVerifierService.GoogleTokenPayload.builder()
                        .email("khach.google@gmail.com")
                        .name("Khách Google")
                        .avatarUrl("https://lh3.googleusercontent.com/avatar.png")
                        .googleId("sub_999888")
                        .build()
        );
        when(userRepository.findByEmailIgnoreCase("khach.google@gmail.com")).thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        GoogleAuthRequestDto req = GoogleAuthRequestDto.builder()
                .idToken("valid-google-jwt")
                .mode("REGISTER")
                .build();

        UserResponseDto res = userService.loginWithGoogle(req);
        assertEquals("khach.google@gmail.com", res.getEmail());
        assertEquals("Khách Google", res.getName());
        assertEquals("CUSTOMER", res.getRole());
        assertEquals(5000, res.getPoints());
        assertEquals("sub_999888", res.getGoogleId());
    }

    @Test
    @DisplayName("16. Đăng ký Google thất bại khi email đã tồn tại trong mode REGISTER")
    void testLoginWithGoogle_RegisterDuplicateThrows() {
        when(userRepository.findByEmailIgnoreCase("nguyen.van.an@gmail.com")).thenReturn(Optional.of(existingUser));

        GoogleAuthRequestDto req = GoogleAuthRequestDto.builder()
                .email("nguyen.van.an@gmail.com")
                .mode("REGISTER")
                .build();

        AppException ex = assertThrows(AppException.class, () -> userService.loginWithGoogle(req));
        assertEquals(ErrorCode.GOOGLE_EMAIL_ALREADY_REGISTERED, ex.getErrorCode());
    }

    @Test
    @DisplayName("17. Đăng nhập Google bằng email chưa đăng ký (không có idToken) -> Ném lỗi GOOGLE_ACCOUNT_NOT_REGISTERED")
    void testLoginWithGoogle_LoginNotRegisteredThrows() {
        when(userRepository.findByEmailIgnoreCase("newbie@gmail.com")).thenReturn(Optional.empty());

        GoogleAuthRequestDto req = GoogleAuthRequestDto.builder()
                .email("newbie@gmail.com")
                .mode("LOGIN")
                .build();

        AppException ex = assertThrows(AppException.class, () -> userService.loginWithGoogle(req));
        assertEquals(ErrorCode.GOOGLE_ACCOUNT_NOT_REGISTERED, ex.getErrorCode());
    }
}
