package com.chickenfun.order.service;

import com.chickenfun.order.entity.DeliveryAddress;
import com.chickenfun.order.repository.DeliveryAddressRepository;
import com.chickenfun.order.service.impl.DeliveryAddressServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DeliveryAddressServiceTest {

    @Mock
    private DeliveryAddressRepository addressRepository;

    @InjectMocks
    private DeliveryAddressServiceImpl addressService;

    private DeliveryAddress address1;
    private DeliveryAddress address2;

    @BeforeEach
    void setUp() {
        address1 = DeliveryAddress.builder()
                .id(1L)
                .publicId("addr_home_01")
                .userPublicId("usr_an_01")
                .recipientName("Nguyen Van An")
                .phoneNumber("0912345678")
                .addressLine("720A Dien Bien Phu")
                .label("HOME")
                .isDefault(true)
                .build();

        address2 = DeliveryAddress.builder()
                .id(2L)
                .publicId("addr_office_02")
                .userPublicId("usr_an_01")
                .recipientName("Nguyen Van An (Cong ty)")
                .phoneNumber("0912345678")
                .addressLine("2 Hai Trieu, Q1")
                .label("OFFICE")
                .isDefault(false)
                .build();
    }

    @Test
    @DisplayName("1. Lấy danh sách sổ địa chỉ theo mã khách hàng (userPublicId)")
    void testGetAddressesByUser() {
        when(addressRepository.findByUserPublicIdOrderByIsDefaultDescCreatedAtDesc("usr_an_01"))
                .thenReturn(List.of(address1, address2));

        List<DeliveryAddress> result = addressService.getAddressesByUser("usr_an_01");

        assertNotNull(result);
        assertEquals(2, result.size());
        assertEquals("HOME", result.get(0).getLabel());
        assertTrue(result.get(0).getIsDefault());
    }

    @Test
    @DisplayName("2. Thêm địa chỉ mới và tự động sinh publicId")
    void testCreateAddress() {
        DeliveryAddress newAddr = DeliveryAddress.builder()
                .userPublicId("usr_an_01")
                .recipientName("Tran Thi B")
                .phoneNumber("0988776655")
                .addressLine("123 Le Loi")
                .label("HOME")
                .isDefault(false)
                .build();

        when(addressRepository.save(any(DeliveryAddress.class))).thenAnswer(invocation -> invocation.getArgument(0));

        DeliveryAddress saved = addressService.createAddress(newAddr);

        assertNotNull(saved);
        assertNotNull(saved.getPublicId());
        assertTrue(saved.getPublicId().startsWith("addr_home_"));
        assertNotNull(saved.getCreatedAt());
    }

    @Test
    @DisplayName("3. Đổi địa chỉ mặc định (Chỉ 1 địa chỉ được mang cờ isDefault = true)")
    void testSetDefaultAddress() {
        List<DeliveryAddress> userAddresses = new ArrayList<>(List.of(address1, address2));
        when(addressRepository.findByUserPublicIdOrderByIsDefaultDescCreatedAtDesc("usr_an_01"))
                .thenReturn(userAddresses);

        // Đặt address2 (id=2) làm mặc định
        addressService.setDefaultAddress(2L, "usr_an_01");

        // address1 phải thành false, address2 thành true
        assertFalse(address1.getIsDefault());
        assertTrue(address2.getIsDefault());
        verify(addressRepository, times(2)).save(any(DeliveryAddress.class));
    }

    @Test
    @DisplayName("4. Xóa địa chỉ khỏi sổ địa chỉ")
    void testDeleteAddress() {
        doNothing().when(addressRepository).deleteById(1L);

        addressService.deleteAddress(1L);

        verify(addressRepository, times(1)).deleteById(1L);
    }
}
