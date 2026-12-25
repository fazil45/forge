import React from "react";
import SpecularButton from "../SpecularButton";
import { LogOut, UserRound, X } from "lucide-react";

type User = {
  id: string;
  name: string;
  email: string;
};

export const ProfileCard = ({
  setProfileBarOpen,
  user,
  signout,
  queryClient,
}: {
  setProfileBarOpen: (open: boolean) => void;
  user: User;
  signout: () => Promise<void>;
  queryClient: any;
}) => {
  return (
    <div className="fixed right-4 top-16 z-50 w-[calc(100vw-2rem)] max-w-lg overflow-hidden rounded-xl border border-[#39305a] bg-[#14151d] text-left shadow-[0_24px_90px_rgba(0,0,0,.5)] sm:right-5 sm:top-18">
      <div className="p-5 sm:p-8">
        <SpecularButton
          type="button"
          onClick={() => setProfileBarOpen(false)}
          aria-label="Close account card"
          className="absolute right-5 top-5 grid size-8 place-items-center rounded-lg text-[#777580] transition hover:bg-[#211f2b] hover:text-white cursor-pointer"
        >
          <X size={16} />
        </SpecularButton>
        <div className="grid size-12 place-items-center rounded-sm border border-[#39305c] bg-[#211e36] text-[#a99afc]">
          <UserRound size={20} />
        </div>
        <p className="mt-6 text-[10px] font-semibold uppercase tracking-[.16em] text-[#aaa1d4]">
          Account
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-.03em] text-[#f4f2f7]">
          {user?.name}
        </h2>
        <p className="mt-1 text-sm text-[#858291]">{user?.email}</p>
        <div className="mt-2 rounded-sm border border-[#292b35] bg-[#111217] px-4 py-3 text-xs text-[#858291]">
          Your Forge account is ready to turn ideas into working products.
        </div>
        <SpecularButton
          type="button"
          onClick={async () => {
            await signout();
            queryClient.setQueryData(["me"], null);
            setProfileBarOpen(false);
          }}
          className="cursor-pointer mt-3 flex w-full items-center justify-center gap-2 rounded-sm border border-[#393444] px-4 py-3 text-sm font-medium text-[#d8d4e3] transition hover:border-[#5b4e8d] hover:bg-[#211f2b]"
        >
          <LogOut size={15} />
          Sign out
        </SpecularButton>
      </div>
    </div>
  );
};

export default ProfileCard;
