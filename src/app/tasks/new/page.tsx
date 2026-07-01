import { AuthGate } from "@/components/AuthGate";
import { QuestionnaireForm } from "@/components/QuestionnaireForm";
export default function NewTaskPage() { return <AuthGate><QuestionnaireForm /></AuthGate>; }
