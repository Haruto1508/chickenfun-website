import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  UserPlus,
  Users,
  Mail,
  Phone,
  Lock,
  ShieldCheck,
  CreditCard,
  FileSpreadsheet,
  RefreshCw,
  Loader2,
  Eye,
  EyeOff,
  AlertCircle
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { User } from '../../types';
import { userService } from '../../services/userService';
import { normalizeRole } from '../../utils/rbac';

type StaffRoleOption = 'SELLER' | 'ACCOUNTANT' | 'ADMIN';

export const AdminStaffTab: React.FC = () => {
  const { t } = useTranslation();
  const { showNotification } = useStore();

  const [staffList, setStaffList] = useState<User[]>([]);
  const [isLoadingList, setIsLoadingList] = useState<boolean>(false);
  const [roleFilter, setRoleFilter] = useState<'ALL' | StaffRoleOption>('ALL');

  // Create form state
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [selectedRole, setSelectedRole] = useState<StaffRoleOption>('SELLER');
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [updatingPublicId, setUpdatingPublicId] = useState<string | null>(null);

  const loadStaffAccounts = useCallback(async () => {
    setIsLoadingList(true);
    try {
      const accounts = await userService.listStaffAccounts();
      setStaffList(accounts);
    } catch (err: any) {
      showNotification(err?.message || 'Không thể tải danh sách tài khoản', 'error');
    } finally {
      setIsLoadingList(false);
    }
  }, [showNotification]);

  useEffect(() => {
    let active = true;
    userService
      .listStaffAccounts()
      .then((accounts) => {
        if (active) setStaffList(accounts);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim() || !email.trim() || password.length < 6) {
      setFormError(t('admin.staffValidationMissing'));
      return;
    }

    setIsCreating(true);
    try {
      const created = await userService.createStaffAccount({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
        role: selectedRole
      });
      setStaffList((prev) => [created, ...prev]);
      showNotification(
        t('admin.staffCreateSuccess', { email: created.email, role: selectedRole }),
        'success'
      );
      setName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setSelectedRole('SELLER');
    } catch (err: any) {
      const msg = err?.message || 'Không thể tạo tài khoản';
      setFormError(msg);
      showNotification(msg, 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const handleChangeRole = async (publicId: string, newRole: StaffRoleOption) => {
    setUpdatingPublicId(publicId);
    try {
      const updated = await userService.updateStaffRole(publicId, newRole);
      setStaffList((prev) =>
        prev.map((item) => (item.publicId === publicId ? updated : item))
      );
      showNotification(t('admin.staffRoleUpdated', { role: newRole }), 'success');
    } catch (err: any) {
      showNotification(err?.message || 'Không thể cập nhật quyền', 'error');
    } finally {
      setUpdatingPublicId(null);
    }
  };

  const filteredStaff = staffList.filter((u) => {
    if (roleFilter === 'ALL') return true;
    return normalizeRole(u.role) === roleFilter;
  });

  const getRoleBadge = (role?: string | null) => {
    const norm = normalizeRole(role);
    if (norm === 'ADMIN') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-50 text-[#D9383A] border border-red-200">
          <ShieldCheck className="w-3 h-3" />
          ADMIN
        </span>
      );
    }
    if (norm === 'ACCOUNTANT') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <FileSpreadsheet className="w-3 h-3" />
          ACCOUNTANT
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
        <CreditCard className="w-3 h-3" />
        SELLER
      </span>
    );
  };

  return (
    <div className="space-y-5">
      {/* Section Header */}
      <div className="bg-white rounded-[2rem] p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-[#1F1D1A]">
            {t('admin.staffSectionTitle')}
          </h2>
          <p className="text-xs text-[#736B63] mt-0.5">
            {t('admin.staffSectionSub')}
          </p>
        </div>
        <button
          type="button"
          onClick={loadStaffAccounts}
          disabled={isLoadingList}
          className="cursor-pointer self-start sm:self-auto px-3.5 py-2 rounded-xl bg-[#FAF7F2] hover:bg-[#F5F1E9] border border-[#EFE9DE] text-xs font-bold text-[#1F1D1A] flex items-center gap-1.5 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#D9383A] ${isLoadingList ? 'animate-spin' : ''}`} />
          <span>{t('accountant.refreshBtn')}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Create Staff Account Card (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-[2rem] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-[#EFE9DE]">
            <div className="p-2.5 rounded-2xl bg-[#FFF1F0] text-[#D9383A]">
              <UserPlus className="w-5 h-5" />
            </div>
            <h3 className="font-black text-[#1F1D1A] text-base">
              {t('admin.staffCreateTitle')}
            </h3>
          </div>

          {formError && (
            <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleCreateStaff} className="space-y-3.5 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-[#1F1D1A] block">
                {t('admin.staffFullName')} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('admin.staffFullNamePlaceholder')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EFE9DE] bg-[#FAF7F2] focus:bg-white focus:border-[#D9383A] focus:outline-none text-xs font-semibold text-[#1F1D1A]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#1F1D1A] block">
                {t('admin.staffEmail')} <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-[#A39B91] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('admin.staffEmailPlaceholder')}
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#EFE9DE] bg-[#FAF7F2] focus:bg-white focus:border-[#D9383A] focus:outline-none text-xs font-semibold text-[#1F1D1A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-bold text-[#1F1D1A] block">
                  {t('admin.staffPhone')}
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-[#A39B91] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0909..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#EFE9DE] bg-[#FAF7F2] focus:bg-white focus:border-[#D9383A] focus:outline-none text-xs font-semibold text-[#1F1D1A]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#1F1D1A] block">
                  {t('admin.staffPassword')} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-[#A39B91] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('admin.staffPasswordHint')}
                    className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-[#EFE9DE] bg-[#FAF7F2] focus:bg-white focus:border-[#D9383A] focus:outline-none text-xs font-semibold text-[#1F1D1A]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="cursor-pointer absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A39B91] hover:text-[#1F1D1A]"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Role Selection */}
            <div className="space-y-1.5 pt-1">
              <label className="font-bold text-[#1F1D1A] block">
                {t('admin.staffRole')} <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 gap-2">
                {[
                  {
                    value: 'SELLER' as StaffRoleOption,
                    label: t('admin.staffRoleSeller'),
                    icon: CreditCard,
                    activeClass: 'border-amber-400 bg-amber-50 text-amber-900'
                  },
                  {
                    value: 'ACCOUNTANT' as StaffRoleOption,
                    label: t('admin.staffRoleAccountant'),
                    icon: FileSpreadsheet,
                    activeClass: 'border-emerald-400 bg-emerald-50 text-emerald-900'
                  },
                  {
                    value: 'ADMIN' as StaffRoleOption,
                    label: t('admin.staffRoleAdmin'),
                    icon: ShieldCheck,
                    activeClass: 'border-red-400 bg-red-50 text-[#D9383A]'
                  }
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = selectedRole === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setSelectedRole(opt.value)}
                      className={`cursor-pointer w-full px-3.5 py-2.5 rounded-xl border text-left font-bold flex items-center gap-2.5 transition ${
                        active
                          ? opt.activeClass
                          : 'border-[#EFE9DE] bg-[#FAF7F2] text-[#736B63] hover:text-[#1F1D1A]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={isCreating}
              className="cursor-pointer w-full py-3 mt-2 bg-[#D9383A] hover:bg-[#C52B2D] disabled:bg-stone-300 text-white rounded-xl font-black text-xs shadow-sm transition flex items-center justify-center gap-2"
            >
              {isCreating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t('admin.staffCreating')}</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>{t('admin.staffCreateBtn')}</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Staff List Card (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-[2rem] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EFE9DE] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#EFE9DE]">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-[#FAF7F2] text-[#1F1D1A] border border-[#EFE9DE]">
                <Users className="w-4 h-4 text-[#D9383A]" />
              </div>
              <h3 className="font-black text-[#1F1D1A] text-base">
                {t('admin.staffListTitle', { count: filteredStaff.length })}
              </h3>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {(['ALL', 'SELLER', 'ACCOUNTANT', 'ADMIN'] as const).map((rf) => (
                <button
                  key={rf}
                  type="button"
                  onClick={() => setRoleFilter(rf)}
                  className={`cursor-pointer px-3 py-1 rounded-xl text-[11px] font-bold transition ${
                    roleFilter === rf
                      ? 'bg-[#1F1D1A] text-white'
                      : 'bg-[#FAF7F2] text-[#736B63] hover:text-[#1F1D1A]'
                  }`}
                >
                  {rf === 'ALL' ? t('admin.staffFilterAll') : rf}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F2] text-[#736B63] uppercase font-bold tracking-wider border-b border-[#EFE9DE]">
                <tr>
                  <th className="p-3">{t('admin.staffColAccount')}</th>
                  <th className="p-3">{t('admin.staffColContact')}</th>
                  <th className="p-3">{t('admin.staffColRole')}</th>
                  <th className="p-3 text-right">{t('admin.staffColChangeRole')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F1E9] text-[#1F1D1A]">
                {filteredStaff.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-[#736B63] font-medium">
                      {t('admin.staffEmpty')}
                    </td>
                  </tr>
                ) : (
                  filteredStaff.map((staff) => {
                    const currentRoleNorm = normalizeRole(staff.role);
                    const selectValue: StaffRoleOption =
                      currentRoleNorm === 'ADMIN' || currentRoleNorm === 'ACCOUNTANT'
                        ? currentRoleNorm
                        : 'SELLER';
                    return (
                      <tr key={staff.publicId} className="hover:bg-[#FAF7F2]/60 transition">
                        <td className="p-3">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={staff.avatarUrl}
                              alt={staff.name}
                              className="w-8 h-8 rounded-full object-cover border border-[#EFE9DE] shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="font-bold text-[#1F1D1A] truncate">
                                {staff.name}
                              </div>
                              <div className="text-[11px] text-[#736B63] font-mono truncate">
                                {staff.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="font-semibold text-[#1F1D1A]">
                            {staff.phone || '—'}
                          </div>
                          <div className="text-[10px] text-[#A39B91] font-mono">
                            {staff.publicId}
                          </div>
                        </td>
                        <td className="p-3">{getRoleBadge(staff.role)}</td>
                        <td className="p-3 text-right">
                          <select
                            value={selectValue}
                            disabled={updatingPublicId === staff.publicId}
                            onChange={(e) =>
                              handleChangeRole(
                                staff.publicId,
                                e.target.value as StaffRoleOption
                              )
                            }
                            className="cursor-pointer bg-[#FAF7F2] border border-[#EFE9DE] rounded-xl px-2.5 py-1.5 text-[11px] font-bold text-[#1F1D1A] focus:border-[#D9383A] focus:outline-none disabled:opacity-60"
                          >
                            <option value="SELLER">SELLER</option>
                            <option value="ACCOUNTANT">ACCOUNTANT</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
