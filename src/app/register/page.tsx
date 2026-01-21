import RegisterForm from "@/components/auth/RegistrationForm"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import Link from "next/link"

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Create Character</CardTitle>
          <CardDescription>
            Begin your productivity journey today
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RegisterForm />
          
          <div className="mt-4 text-center text-sm">
            Already have a profile?{" "}
            <Link href="/login" className="text-blue-600 hover:underline">
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}