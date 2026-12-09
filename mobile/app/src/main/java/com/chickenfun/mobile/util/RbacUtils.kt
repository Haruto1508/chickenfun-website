package com.chickenfun.mobile.util

import com.chickenfun.mobile.data.model.AppRole
import com.chickenfun.mobile.data.model.User

enum class NormalizedRole {
    CUSTOMER,
    SELLER,
    ADMIN,
    ACCOUNTANT
}

object RbacUtils {

    fun normalizeRole(role: String?): NormalizedRole {
        return when ((role ?: "CUSTOMER").trim().uppercase()) {
            "ADMIN" -> NormalizedRole.ADMIN
            "SELLER", "STAFF_POS" -> NormalizedRole.SELLER
            "ACCOUNTANT" -> NormalizedRole.ACCOUNTANT
            else -> NormalizedRole.CUSTOMER
        }
    }

    /**
     * Strict portal isolation matching web RBAC rules:
     * - Customer storefront: guests, CUSTOMER, and ADMIN only. SELLER and ACCOUNTANT are blocked.
     * - Staff portals (ADMIN, SELLER, ACCOUNTANT): require an authenticated account with matching role.
     */
    fun canRoleAccessPortal(
        userRole: String?,
        targetPortal: AppRole,
        isAuthenticated: Boolean = !userRole.isNullOrBlank()
    ): Boolean {
        if (targetPortal == AppRole.CUSTOMER) {
            if (!isAuthenticated || userRole.isNullOrBlank()) return true
            val norm = normalizeRole(userRole)
            return norm == NormalizedRole.CUSTOMER || norm == NormalizedRole.ADMIN
        }

        if (!isAuthenticated || userRole.isNullOrBlank()) return false
        val norm = normalizeRole(userRole)
        return when (targetPortal) {
            AppRole.ADMIN -> norm == NormalizedRole.ADMIN
            AppRole.SELLER -> norm == NormalizedRole.SELLER
            AppRole.ACCOUNTANT -> norm == NormalizedRole.ACCOUNTANT
            AppRole.CUSTOMER -> true
        }
    }

    fun resolveHeaderRoleFromUser(user: User?): NormalizedRole {
        if (user == null || user.role.isBlank()) return NormalizedRole.CUSTOMER
        return normalizeRole(user.role)
    }

    fun isAssignableStaffRole(role: String?): Boolean {
        val upper = (role ?: "").trim().uppercase()
        return upper == "SELLER" || upper == "ACCOUNTANT" || upper == "ADMIN"
    }
}
