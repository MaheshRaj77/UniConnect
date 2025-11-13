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

async function createAdminAccount() {
  try {
    console.log('Creating admin account...');
    
    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: 'test1@admin.in',
      password: '123456',
      email_confirm: true,
    });

    if (authError) {
      console.error('Error creating auth user:', authError);
      return;
    }

    console.log('Auth user created:', authData.user?.id);

    // Create user profile
    if (authData.user) {
      const { data: profileData, error: profileError } = await supabase
        .from('users')
        .insert([
          {
            id: authData.user.id,
            email: 'test1@admin.in',
            role: 'admin',
          },
        ])
        .select();

      if (profileError) {
        console.error('Error creating user profile:', profileError);
        return;
      }

      console.log('✅ Admin account created successfully!');
      console.log('Email: test1@admin.in');
      console.log('Password: 123456');
      console.log('Role: admin');
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

createAdminAccount().then(() => {
  process.exit(0);
});
