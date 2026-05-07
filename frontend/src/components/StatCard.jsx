import { motion } from "framer-motion";

export default function StatCard({ icon: Icon, label, value, tone = "blue", delta }) {
  return (
    <motion.div whileHover={{ y: -5 }} className={`stat-card tone-${tone}`}>
      <div className="stat-icon"><Icon size={20} /></div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{delta}</small>
    </motion.div>
  );
}
