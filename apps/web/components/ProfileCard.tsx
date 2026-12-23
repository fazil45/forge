import React from "react";

type User = {
  id: string;
  name: string;
  email: string;
  data?: {
    data: {
      name: string;
      email: string;
    };
  };
};

export const ProfileCard = ({ user }: { user: User }) => {
  return (
    <div className="flex items-center gap-4 rounded-lg border border-[#393444] bg-[#1c1b2a] p-4">
      <div className="flex flex-col gap-2 ">
        <p className="text-sm text-[#aaa6b5]">{user.name}</p>
        <p className="text-sm text-[#aaa6b5]">{user.email}</p>
      </div>
    </div>
  );
};

export default ProfileCard;
