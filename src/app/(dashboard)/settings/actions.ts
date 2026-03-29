"use server";

import { auth, clerkClient } from "@clerk/nextjs/server";

export async function getUsers() {
  const client = await clerkClient();
  const { data: users } = await client.users.getUserList({ limit: 100 });
  return users.map((u) => ({
    id: u.id,
    email: u.emailAddresses[0]?.emailAddress || "",
    firstName: u.firstName,
    lastName: u.lastName,
    imageUrl: u.imageUrl,
    createdAt: u.createdAt,
    lastSignInAt: u.lastSignInAt,
  }));
}

export async function getInvitations() {
  const client = await clerkClient();
  const { data: invitations } = await client.invitations.getInvitationList({
    limit: 50,
  });
  return invitations.map((inv) => ({
    id: inv.id,
    emailAddress: inv.emailAddress,
    status: inv.status,
    createdAt: inv.createdAt,
  }));
}

export async function sendInvite(
  email: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const client = await clerkClient();
    await client.invitations.createInvitation({
      emailAddress: email,
      redirectUrl: `${process.env.NEXT_PUBLIC_APP_URL}/sign-up`,
      ignoreExisting: false,
    });
    return { success: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Failed to send invite";
    return { success: false, error: msg };
  }
}

export async function revokeInvite(
  invitationId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const client = await clerkClient();
    await client.invitations.revokeInvitation(invitationId);
    return { success: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Failed to revoke invite";
    return { success: false, error: msg };
  }
}

export async function removeUser(
  userId: string
): Promise<{ success: boolean; error?: string }> {
  const { userId: currentUserId } = await auth();
  if (userId === currentUserId) {
    return { success: false, error: "Cannot remove yourself" };
  }
  try {
    const client = await clerkClient();
    await client.users.deleteUser(userId);
    return { success: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Failed to remove user";
    return { success: false, error: msg };
  }
}
