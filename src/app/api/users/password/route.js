import { NextResponse } from 'next/server';
import { updateUserPassword } from '@/lib/db';
import { getUserIdFromRequest } from '@/lib/auth';

export async function POST(request) {
  try {
    const userPayload = getUserIdFromRequest(request);
    if (!userPayload) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { currentPassword, newPassword } = await request.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }
    
    if (newPassword.length < 6) {
      return NextResponse.json({ message: 'New password must be at least 6 characters long' }, { status: 400 });
    }

    await updateUserPassword(userPayload.id, currentPassword, newPassword);

    return NextResponse.json({
      message: 'Password updated successfully'
    });
  } catch (error) {
    console.error('Password Update API Error:', error);
    
    if (error.message === 'Incorrect current password') {
      return NextResponse.json({ message: 'Incorrect current password' }, { status: 400 });
    }
    
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}
