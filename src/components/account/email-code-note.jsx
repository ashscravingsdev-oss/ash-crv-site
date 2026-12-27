"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useDispatch } from "react-redux"
import Cookies from "js-cookie"
import { toast } from "sonner"
import { sendOtp } from "@/store/authSlice"
import { codeIsFresh, markCodeSent, withRedirect } from "@/lib/after-login"

/**
 * A quiet line for someone who hasn't confirmed their email yet. The code is
 * optional: ordering works without it. newOnly: just for an account made minutes ago.
 */
const EmailCodeNote = ({ redirect, newOnly = false, className = "" }) => {
    const router = useRouter()
    const dispatch = useDispatch()
    const [email, setEmail] = useState(null)
    const [fresh, setFresh] = useState(false)
    const [sending, setSending] = useState(false)

    useEffect(() => {
        const saved = Cookies.get("user")
        const user = saved ? JSON.parse(saved) : null
        const isFresh = codeIsFresh()
        setFresh(isFresh)
        if (user?.email && !user.is_verified && (isFresh || !newOnly)) setEmail(user.email)
    }, [newOnly])

    if (!email) return null

    const open = async () => {
        if (!codeIsFresh()) {
            setSending(true)
            try {
                await dispatch(sendOtp(email)).unwrap()
                markCodeSent()
            } catch {
                toast.error("I couldn't send the code. Please try again in a minute.")
                setSending(false)
                return
            }
        }
        router.push(withRedirect(`/verify-code?email=${encodeURIComponent(email)}`, redirect))
    }

    return (
        <p role="status" className={`border-l-2 border-brand-matcha pl-4 text-foreground/80 leading-relaxed ${className}`}>
            {newOnly && "Your account is ready. "}
            {fresh
                ? "I emailed you a code to confirm your email. No rush, you can order without it. "
                : "Your email isn't confirmed yet. It's optional, and it only takes a quick code. "}
            <button
                type="button"
                onClick={open}
                disabled={sending}
                className="text-brand-tobacco-deep underline underline-offset-4 decoration-brand-tobacco/40 hover:decoration-brand-tobacco"
            >
                {sending ? "Sending..." : fresh ? "Enter my code" : "Send me a code"}
            </button>
        </p>
    )
}

export default EmailCodeNote
