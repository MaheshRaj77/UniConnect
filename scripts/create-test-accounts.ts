import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function createTestAccounts() {
  try {
    console.log('Creating test accounts...\n');
    
    // Test Student Account
    console.log('Creating student account...');
    const studentEmail = 'student@test.com';
    const studentPassword = 'password123';

    const { data: studentAuthData, error: studentAuthError } = await supabase.auth.admin.createUser({
      email: studentEmail,
      password: studentPassword,
      email_confirm: true,
    });

    if (studentAuthError) {
      console.error('Error creating student auth user:', studentAuthError);
    } else if (studentAuthData.user) {
      const { error: studentProfileError } = await supabase
        .from('users')
        .insert([
          {
            id: studentAuthData.user.id,
            email: studentEmail,
            role: 'student',
          },
        ]);

      if (studentProfileError) {
        console.error('Error creating student profile:', studentProfileError);
      } else {
        console.log('✅ Student account created!');
        console.log('   Email: ' + studentEmail);
        console.log('   Password: ' + studentPassword);
        console.log('   Role: student\n');
      }
    }

    // Test Admin Account (already created, but showing for reference)
    console.log('Admin account (already exists):');
    console.log('✅ Admin account');
    console.log('   Email: test1@admin.in');
    console.log('   Password: 123456');
    console.log('   Role: admin\n');

  } catch (error) {
    console.error('Error:', error);
  }
}

await createTestAccounts();
process.exit(0);
