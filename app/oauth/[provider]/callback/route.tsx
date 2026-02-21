'use server'

import { redirect } from "next/navigation";
import { ApiClient, CredentialsAttributes } from "../../../../services/clients/api";
import { NextRequest } from "next/server";
import { create as createSession } from "../../../lib/session";

type PostParams = {
  params: Promise<{
    provider: string,
  }>
};

export async function POST(request: NextRequest, { params }: PostParams) {
  console.log(request.body);
  const provider: string = (await params).provider;
  const token: CredentialsAttributes = await ApiClient.forwardOauthCallback(request, provider);
  console.log('TOKEN: ', token);
  await createSession(token);
  redirect('/');
}