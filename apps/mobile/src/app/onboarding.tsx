import * as DocumentPicker from 'expo-document-picker';
import { Redirect, router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Button,
  Card,
  DataTable,
  Form,
  ScreenContainer,
  SectionHeader,
  Stack,
  StepTimeline,
  Text,
  TextField,
  type TextFieldHandle,
} from '@cts/ui';
import { useAppSession } from '../AppSessionProvider';
import {
  getOnboardingDraft,
  updateOnboardingDraft,
  type OnboardingDraft,
  type OnboardingStep,
} from '../onboardingDraft';

const steps: OnboardingStep[] = ['personal', 'skills', 'review'];

export default function OnboardingRoute() {
  const { state, saveOnboardingDraft, finishOnboarding } = useAppSession();
  const associateId = state.identity?.associate_id ?? '';
  const associateName = state.profile?.associate_name ?? '';
  const [draft, setDraft] = useState<OnboardingDraft>(() =>
    getOnboardingDraft(associateId, associateName),
  );
  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [addressError, setAddressError] = useState('');
  const [fileError, setFileError] = useState('');
  const [skillTitle, setSkillTitle] = useState('');
  const [skillDescription, setSkillDescription] = useState('');
  const [skillError, setSkillError] = useState('');
  const [filePending, setFilePending] = useState(false);
  const nameRef = useRef<TextFieldHandle | null>(null);
  const phoneRef = useRef<TextFieldHandle | null>(null);
  const addressRef = useRef<TextFieldHandle | null>(null);

  useEffect(() => {
    if (associateId) setDraft(getOnboardingDraft(associateId, associateName));
  }, [associateId, associateName]);

  if (!state.identity || !state.profile) return <Redirect href="/login" />;
  if (state.screen === 'profile') return <Redirect href="/profile" />;
  if (state.screen === 'portal') return <Redirect href="/portal" />;
  if (state.screen === 'login') return <Redirect href="/login" />;

  const update = (patch: Partial<OnboardingDraft>) => {
    setDraft(updateOnboardingDraft(associateId, associateName, patch));
  };
  const saveAndExit = () => {
    saveOnboardingDraft();
    router.replace('/profile');
  };
  const nextFromPersonal = () => {
    const errors = {
      name: draft.name.trim() ? '' : 'Enter your name.',
      phone: /^\+?[\d ()-]{8,20}$/.test(draft.phone.trim()) ? '' : 'Enter a valid phone number.',
      address: draft.address.trim() ? '' : 'Enter your address.',
    };
    setNameError(errors.name);
    setPhoneError(errors.phone);
    setAddressError(errors.address);
    if (errors.name) nameRef.current?.focus();
    else if (errors.phone) phoneRef.current?.focus();
    else if (errors.address) addressRef.current?.focus();
    else update({ step: 'skills' });
  };
  const addSkill = () => {
    const title = skillTitle.trim();
    const description = skillDescription.trim();
    if (!title || !description) {
      setSkillError('Enter both a skill title and description.');
      return;
    }
    if (
      state.profile?.skills.some((skill) => skill.title.toLowerCase() === title.toLowerCase()) ||
      draft.pendingSkills.some((skill) => skill.title.toLowerCase() === title.toLowerCase())
    ) {
      setSkillError('A skill with this title already exists.');
      return;
    }
    update({
      pendingSkills: [
        ...draft.pendingSkills,
        {
          skillId: `${associateId}-draft-skill-${draft.pendingSkills.length + 1}`,
          title,
          description,
        },
      ],
    });
    setSkillTitle('');
    setSkillDescription('');
    setSkillError('');
  };
  const chooseCv = async () => {
    setFilePending(true);
    setFileError('');
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        multiple: false,
        copyToCacheDirectory: false,
        base64: false,
      });
      if (result.canceled) return;
      const file = result.assets[0];
      if (
        !file ||
        file.mimeType !== 'application/pdf' ||
        !file.name.toLowerCase().endsWith('.pdf')
      ) {
        setFileError('Choose a PDF file.');
        return;
      }
      if (typeof file.size !== 'number' || file.size <= 0 || file.size > 5 * 1024 * 1024) {
        setFileError('The PDF must be smaller than 5 MB and include file size metadata.');
        return;
      }
      update({ cvName: file.name, cvSize: file.size, noCv: false });
    } catch (error) {
      setFileError(error instanceof Error ? error.message : 'The document picker failed.');
    } finally {
      setFilePending(false);
    }
  };
  const currentStep = steps.indexOf(draft.step);

  return (
    <ScreenContainer safeArea padding="lg">
      <Stack gap="lg">
        <SectionHeader
          title="Complete your profile"
          subtitle="Your progress remains in this app session."
        />
        <StepTimeline
          items={steps.map((step, index) => ({
            id: step,
            label: step === 'personal' ? 'Details' : step === 'skills' ? 'Skills' : 'Review',
            state: index < currentStep ? 'completed' : index === currentStep ? 'current' : 'future',
          }))}
          onItemPress={(id) => {
            if (steps.indexOf(id as OnboardingStep) < currentStep) {
              update({ step: id as OnboardingStep });
            }
          }}
        />
        {draft.step === 'personal' ? (
          <Form>
            <TextField
              ref={nameRef}
              label="Name"
              value={draft.name}
              onChangeText={(name) => {
                update({ name });
                setNameError('');
              }}
              required
              error={nameError}
            />
            <TextField
              ref={phoneRef}
              label="Phone"
              value={draft.phone}
              onChangeText={(phone) => {
                update({ phone });
                setPhoneError('');
              }}
              keyboardType="phone-pad"
              required
              error={phoneError}
            />
            <TextField
              ref={addressRef}
              label="Address"
              value={draft.address}
              onChangeText={(address) => {
                update({ address });
                setAddressError('');
              }}
              required
              error={addressError}
            />
            <Text>
              Associate ID, email, manager, role, location and staffing status are read-only.
            </Text>
            <Button label="Continue to skills" onPress={nextFromPersonal} fullWidth />
          </Form>
        ) : null}
        {draft.step === 'skills' ? (
          <Stack gap="md">
            <DataTable
              columns={[
                {
                  key: 'title',
                  header: 'Title',
                  width: 150,
                  render: (row) => <Text>{row.title}</Text>,
                },
                {
                  key: 'description',
                  header: 'Description',
                  width: 240,
                  render: (row) => <Text>{row.description}</Text>,
                },
                {
                  key: 'status',
                  header: 'Status',
                  width: 120,
                  render: (row) => <Text>{row.status}</Text>,
                },
              ]}
              data={[
                ...state.profile.skills.map((skill) => ({
                  id: skill.skill_id,
                  title: skill.title,
                  description: skill.description,
                  status: skill.approval_status,
                })),
                ...draft.pendingSkills.map((skill) => ({
                  id: skill.skillId,
                  title: skill.title,
                  description: skill.description,
                  status: 'pending (session only)',
                })),
              ]}
              rowKey={(row) => row.id}
              emptyText="No skills yet."
              scrollHint="Swipe horizontally to see every column."
            />
            <Card>
              <Stack gap="sm">
                <Text>
                  Add a skill. Changes are session-only; the demo API does not write domain data.
                </Text>
                {skillError ? <Text tone="error">{skillError}</Text> : null}
                <TextField
                  label="Skill title"
                  value={skillTitle}
                  onChangeText={setSkillTitle}
                  required
                />
                <TextField
                  label="Description"
                  value={skillDescription}
                  onChangeText={setSkillDescription}
                  required
                />
                <Button label="Add new skill" onPress={addSkill} fullWidth />
              </Stack>
            </Card>
            <Button
              label="Back to details"
              variant="secondary"
              onPress={() => update({ step: 'personal' })}
            />
            <Button
              label="Continue to review"
              onPress={() => update({ step: 'review' })}
              fullWidth
            />
          </Stack>
        ) : null}
        {draft.step === 'review' ? (
          <Stack gap="md">
            <Card>
              <Text variant="heading">{draft.name}</Text>
              <Text>{draft.phone}</Text>
              <Text>{draft.address}</Text>
              <Text>{draft.pendingSkills.length} new skill(s), pending in this session.</Text>
            </Card>
            <Text>
              {draft.cvName
                ? `Selected CV: ${draft.cvName} (${Math.ceil((draft.cvSize ?? 0) / 1024)} KB). File stays local and is not uploaded.`
                : 'A CV is optional if you explicitly continue without one.'}
            </Text>
            {fileError ? <Text tone="error">{fileError}</Text> : null}
            <Button label="Choose PDF CV" onPress={() => void chooseCv()} loading={filePending} />
            {draft.cvName ? (
              <Button
                label="Remove selected CV"
                variant="secondary"
                onPress={() => update({ cvName: undefined, cvSize: undefined })}
              />
            ) : (
              <Button
                label={draft.noCv ? 'No CV selected' : 'Continue without a CV'}
                variant="secondary"
                onPress={() => update({ noCv: true })}
              />
            )}
            <Button
              label="Back to skills"
              variant="secondary"
              onPress={() => update({ step: 'skills' })}
            />
            <Button
              label="Finish profile setup"
              onPress={() => {
                if (!draft.cvName && !draft.noCv) {
                  setFileError('Choose a PDF or explicitly continue without a CV.');
                  return;
                }
                finishOnboarding();
                router.replace('/profile');
              }}
              disabled={filePending}
              fullWidth
            />
          </Stack>
        ) : null}
        <Button label="Save and exit" variant="text" onPress={saveAndExit} />
      </Stack>
    </ScreenContainer>
  );
}
