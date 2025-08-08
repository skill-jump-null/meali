import React, { useEffect, useMemo, useState } from 'react';
import RoomLayout from '@/components/templates/RoomLayout';
import TitleBox from '@/components/molecules/TitleBox';
import InputField from '@/components/molecules/InputField';
import Button from '@/components/atoms/Button';
import Avatar from '@/components/atoms/Avatar';
import {
  useProfile,
  UserProfile,
  useUpdateProfile,
  useUploadProfileImage,
  useChangePassword,
} from '@/api/user';
import { useAppNavigate } from '@/router/hooks';
import Text from '@/components/atoms/Text';
import PasswordModal from '@/components/organisms/PasswordModal';

// 로컬 폼 타입 (API 스펙과 유사하게 구성)
interface MentorForm {
  name: string;
  phoneNumber: string;
  school: string;
  grade: string;
  birth: string; // yyyy-mm-dd
  sex: 'M' | 'F';
  profileImageFile?: File | null;
}

interface ParentForm {
  name: string;
  phoneNumber: string;
  relation: string;
}

interface TeacherForm {
  name: string;
  phoneNumber: string;
}

const getInitialForm = (profile?: UserProfile) => {
  if (!profile) {
    return {
      common: {
        name: '',
        phoneNumber: '',
        school: '',
        grade: '',
        birth: '',
        sex: 'M' as const,
        profileImageFile: null,
      },
      parent: { name: '', phoneNumber: '', relation: '' },
      teacher: { name: '', phoneNumber: '' },
    };
  }

  const common: MentorForm = {
    name: profile.name,
    phoneNumber: profile.phoneNumber || '',
    school: profile.school || '',
    grade: profile.grade || '',
    birth: profile.birth || '',
    sex: profile.sex,
    profileImageFile: null,
  };

  return {
    common,
    parent:
      profile.role === 'MENTEE' && profile.parent
        ? {
            name: profile.parent.name || '',
            phoneNumber: profile.parent.phoneNumber || '',
            relation: profile.parent.relation || '',
          }
        : { name: '', phoneNumber: '', relation: '' },
    teacher:
      profile.role === 'MENTEE' && profile.teacher
        ? {
            name: profile.teacher.name || '',
            phoneNumber: profile.teacher.phoneNumber || '',
          }
        : { name: '', phoneNumber: '' },
  };
};

const MyPage: React.FC = () => {
  const { data, isLoading, error } = useProfile();
  const profile = data?.data?.user;
  const { goBack } = useAppNavigate();
  const updateProfile = useUpdateProfile();
  const uploadProfileImage = useUploadProfileImage();
  const changePassword = useChangePassword();

  const [form, setForm] = useState(() => getInitialForm(profile));
  const [imagePreview, setImagePreview] = useState<string | null>(profile?.profileImage || null);

  // 비밀번호 변경 모달 상태
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const openPasswordModal = () => setIsPasswordModalOpen(true);
  const closePasswordModal = () => setIsPasswordModalOpen(false);
  const handleChangePassword = async (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
  ) => {
    try {
      await changePassword.mutateAsync({
        currentPassword,
        newPassword,
      });
      // 성공 시 모달 닫기
      setIsPasswordModalOpen(false);
      // TODO: 성공 메시지 표시 (예: 토스트)
      console.log('비밀번호가 성공적으로 변경되었습니다.');
    } catch (error) {
      // 에러 처리는 모달에서 표시
      console.error('비밀번호 변경 실패:', error);
    }
  };

  // 프로필 로드 후 폼 초기화
  useEffect(() => {
    if (profile) {
      setForm(getInitialForm(profile));
      setImagePreview(profile.profileImage || null);
    }
  }, [profile]);

  const isMentee = useMemo(() => profile?.role === 'MENTEE', [profile?.role]);

  const handleCommonChange =
    (key: keyof MentorForm) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setForm((prev) => ({ ...prev, common: { ...prev.common, [key]: value } }));
    };

  const handleParentChange =
    (key: keyof ParentForm) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setForm((prev) => ({ ...prev, parent: { ...prev.parent, [key]: value } }));
    };

  const handleTeacherChange =
    (key: keyof TeacherForm) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setForm((prev) => ({ ...prev, teacher: { ...prev.teacher, [key]: value } }));
    };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setForm((prev) => ({ ...prev, common: { ...prev.common, profileImageFile: file } }));
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // 1) 이미지 업로드가 있다면 먼저 업로드
      const file = form.common.profileImageFile;
      if (file) {
        await uploadProfileImage.mutateAsync(file);
      }

      // 2) 프로필 정보 업데이트
      const payload = {
        name: form.common.name,
        phoneNumber: form.common.phoneNumber,
        school: form.common.school,
        grade: form.common.grade,
        birth: form.common.birth,
        sex: form.common.sex,
        ...(isMentee
          ? {
              parent: {
                name: form.parent.name,
                phoneNumber: form.parent.phoneNumber,
                relation: form.parent.relation,
              },
              teacher: {
                name: form.teacher.name,
                phoneNumber: form.teacher.phoneNumber,
              },
            }
          : {}),
      };

      await updateProfile.mutateAsync(payload);

      // 성공 후 뒤로가기 또는 토스트 노출 (여기서는 뒤로가기)
      goBack();
    } catch (err) {
      console.error('프로필 저장 실패:', err);
      // TODO: 에러 토스트/메시지 노출
    }
  };

  if (isLoading) {
    return (
      <RoomLayout userRole="member">
        <div className="p-6">로딩 중...</div>
      </RoomLayout>
    );
  }

  if (error) {
    return (
      <RoomLayout userRole="member">
        <div className="p-6 text-red">프로필을 불러오지 못했습니다.</div>
      </RoomLayout>
    );
  }

  return (
    <RoomLayout userRole="member" showTopTabs={false}>
      <div className="sm:px-8 md:px-12">
        {/* 타이틀 */}
        <TitleBox iconName="UserCircleIcon" titleText="회원정보 설정" />

        {/* 폼 */}
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* 프로필 이미지 */}
          <div className="flex items-center gap-6">
            <Avatar
              avatarName={form.common.name}
              avatarSrc={imagePreview || undefined}
              avatarSize="lg"
            />
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                labelText="프로필 이미지"
                inputType="file"
                inputProps={{ accept: 'image/*', onChange: handleImageChange }}
                helperText="이미지를 업로드하여 프로필을 변경할 수 있습니다."
              />
            </div>
          </div>

          {/* 기본 정보 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField
              labelText="이름"
              inputPlaceholder="이름"
              inputProps={{ value: form.common.name, disabled: true, readOnly: true }}
              helperText="이름은 변경할 수 없습니다."
            />
            <InputField
              labelText="생년월일"
              inputType="date"
              inputPlaceholder="2000-01-01"
              inputProps={{ value: form.common.birth, disabled: true, readOnly: true }}
              helperText="생년월일은 변경할 수 없습니다."
            />
            <InputField
              labelText="성별"
              inputPlaceholder="성별"
              inputProps={{
                value: form.common.sex === 'M' ? '남자' : '여자',
                disabled: true,
                readOnly: true,
              }}
              helperText="성별은 변경할 수 없습니다."
            />
            <InputField
              labelText="휴대전화"
              inputType="tel"
              inputPlaceholder="010-1234-5678"
              inputProps={{
                value: form.common.phoneNumber,
                onChange: handleCommonChange('phoneNumber'),
              }}
            />
          </div>

          {/* 학교 정보 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField
              labelText="학교"
              inputPlaceholder="학교"
              inputProps={{ value: form.common.school, onChange: handleCommonChange('school') }}
            />
            <InputField
              labelText="학년"
              inputPlaceholder="1학년"
              inputProps={{ value: form.common.grade, onChange: handleCommonChange('grade') }}
            />
          </div>

          {/* 멘티 추가 정보 */}
          {isMentee && (
            <>
              <div className="border-t border-stroke pt-4" />
              <div className="space-y-6">
                <Text textVariant="title">보호자 정보</Text>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <InputField
                    labelText="보호자 이름"
                    inputPlaceholder="보호자 이름"
                    inputProps={{ value: form.parent.name, onChange: handleParentChange('name') }}
                  />
                  <InputField
                    labelText="보호자 휴대전화"
                    inputType="tel"
                    inputPlaceholder="010-1234-5678"
                    inputProps={{
                      value: form.parent.phoneNumber,
                      onChange: handleParentChange('phoneNumber'),
                    }}
                  />
                  <InputField
                    labelText="관계"
                    inputPlaceholder="부/모/기타"
                    inputProps={{
                      value: form.parent.relation,
                      onChange: handleParentChange('relation'),
                    }}
                  />
                </div>
              </div>

              <div className="space-y-6">
                <Text textVariant="title">담당교사 정보</Text>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputField
                    labelText="교사 이름"
                    inputPlaceholder="교사 이름"
                    inputProps={{ value: form.teacher.name, onChange: handleTeacherChange('name') }}
                  />
                  <InputField
                    labelText="교사 휴대전화"
                    inputType="tel"
                    inputPlaceholder="010-1234-5678"
                    inputProps={{
                      value: form.teacher.phoneNumber,
                      onChange: handleTeacherChange('phoneNumber'),
                    }}
                  />
                </div>
              </div>
            </>
          )}

          {/* 비밀번호 변경 섹션 */}
          <div className="border-t border-stroke pt-4">
            <div className="flex items-center justify-between">
              <Text textVariant="title">비밀번호 변경</Text>
              <Button type="button" buttonVariant="default" onClick={openPasswordModal}>
                비밀번호 변경
              </Button>
            </div>
            <Text textVariant="caption" className="text-text-secondary mt-2 block">
              계정 보안을 위해 주기적으로 비밀번호를 변경하세요.
            </Text>
          </div>

          <div className="flex gap-4 pt-4">
            <Button
              type="button"
              buttonVariant="default"
              buttonSize="lg"
              className="flex-1"
              onClick={goBack}
              disabled={updateProfile.isPending || uploadProfileImage.isPending}
            >
              취소
            </Button>
            <Button
              type="submit"
              buttonVariant="filled"
              buttonSize="lg"
              className="flex-1"
              disabled={updateProfile.isPending || uploadProfileImage.isPending}
            >
              {updateProfile.isPending || uploadProfileImage.isPending ? '저장 중...' : '저장'}
            </Button>
          </div>
        </form>
      </div>

      {/* 비밀번호 변경 모달 */}
      <PasswordModal
        isOpen={isPasswordModalOpen}
        onClose={closePasswordModal}
        onChangePassword={handleChangePassword}
      />
    </RoomLayout>
  );
};

export default MyPage;
