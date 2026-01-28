import { Assignment } from "@/components/Asignments";
import { ScrollArea } from "@/components/ui/scroll-area";
import { fetchAsignments } from "@/lib/actions";
import { Info } from "lucide-react";
import React from "react";

export default async function DriverDashboard() {
  const { assignments } = await fetchAsignments();
  return (
    <div className="p-5 w-full max-w-2xl mx-auto text-lg h-[80vh]">
      <div className="border border-gray-300 rounded-lg w-full h-full flex flex-col">
        <div className="flex justify-between items-center border-b p-5 pb-2 ">
          <h1 className="font-bold">Assignments</h1>
        </div>
        <ScrollArea className="flex flex-col flex-1">
          <div className="h-fit">
            {assignments?.length ? (
              assignments.map((a, i) => <Assignment a={a} key={i} />)
            ) : (
              <>
                <p className="text-center text-xs flex justify-center items-center gap-2 p-5 rounded-lg">
                  <Info />
                  You are all done, no pending assignments!
                </p>
              </>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
