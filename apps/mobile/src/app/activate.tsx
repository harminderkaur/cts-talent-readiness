import React, { useState } from 'react';
import { router } from 'expo-router';
import {
  Button,
  ErrorState,
  Form,
  ScreenContainer,
  SectionHeader,
  Stack,
  TextField,
} from '@cts/ui';
import { useAppSession } from '../AppSessionProvider';

export default function ActivateRoute() {
  const { state, activate } = useAppSession();
  const [email, setEmail] = useState('');
  const [associateId, setAssociateId] = useState('');

  const submit = async () => {
    if (await activate(email, associateId)) router.replace('/portal');
  };

  return (
    <ScreenContainer safeArea padding="lg">
      <Stack gap="lg">
        <SectionHeader
          title="Activate account"
          subtitle="Verify a fictional email and string ID."
        />
        {state.error ? <ErrorState title="Activation not completed" message={state.error} /> : null}
        <Form pending={state.loading}>
          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            required
          />
          <TextField
            label="Associate ID"
            value={associateId}
            onChangeText={setAssociateId}
            keyboardType="number-pad"
            required
            helpText="Keep this as text so leading zeroes are preserved."
          />
          <Button
            label="Continue to demo company sign-in"
            onPress={() => void submit()}
            loading={state.loading}
            disabled={state.loading}
            fullWidth
            minimumHeight={54}
          />
        </Form>
        <Button label="Back to sign in" variant="text" onPress={() => router.replace('/login')} />
      </Stack>
    </ScreenContainer>
  );
}
