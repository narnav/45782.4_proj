import toast from 'react-hot-toast';

class Notify {
    private baseStyle = {
        background: '#ffffff',
        color: '#2c3e50',
        border: '1px solid #e2e8f0',
        padding: '16px',
        borderRadius: '12px',
        fontSize: '15px',
        fontWeight: '600',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
        fontFamily: 'Segoe UI, sans-serif',
        direction: 'ltr' as const,
        textAlign: 'right' as const,
        maxWidth: '400px'
    };

    public success(msg: string): void {
        toast.success(msg, {
            style: this.baseStyle,
            iconTheme: {
                primary: '#27ae60',
                secondary: '#fff'
            }
        });
    }

    public error(msg: string): void {
        toast.error(msg, {
            style: {
                ...this.baseStyle,
                border: '1px solid #fdeaea',
                background: '#fff5f5'
            },
            iconTheme: {
                primary: '#e74c3c',
                secondary: '#fff'
            }
        });
    }

    public warning(msg: string): void {
        toast(msg, {
            icon: '⚠️',
            style: {
                ...this.baseStyle,
                border: '1px solid #fef3c7',
                background: '#fffbeb',
                color: '#d97706'
            }
        });
    }

    public future(msg: string): void {
        toast(msg, {
            icon: '📅',
            style: this.baseStyle
        });
    }
}

const notify = new Notify();
export default notify;