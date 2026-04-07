// src/components/DateSelector.js
import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { COLORS, SPACING } from '../constants/theme';
import dayjs from 'dayjs';
import 'dayjs/locale/pt-br';

dayjs.locale('pt-br');

// Gera array de datas: 3 dias atrás até 3 dias à frente
function generateDates() {
  const dates = [];
  for (let i = -3; i <= 3; i++) {
    dates.push(dayjs().add(i, 'day'));
  }
  return dates;
}

const DAYS_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MONTHS_PT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

export default function DateSelector({ selectedDate, onDateChange }) {
  const scrollRef = useRef(null);
  const dates = generateDates();

  // Scroll to today on mount
  useEffect(() => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({ x: 3 * 64, animated: false });
    }, 100);
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {dates.map((date) => {
          const isSelected = date.isSame(selectedDate, 'day');
          const isToday = date.isSame(dayjs(), 'day');
          const dayName = isToday ? 'Hoje' : DAYS_PT[date.day()];
          const dayNum = date.date();
          const month = MONTHS_PT[date.month()];

          return (
            <TouchableOpacity
              key={date.format('YYYY-MM-DD')}
              style={[styles.dateItem, isSelected && styles.dateItemSelected]}
              onPress={() => onDateChange(date)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.dayName,
                  isSelected && styles.textSelected,
                  isToday && !isSelected && styles.todayText,
                ]}
              >
                {dayName}
              </Text>
              <Text style={[styles.dayNum, isSelected && styles.textSelected]}>
                {dayNum}
              </Text>
              <Text style={[styles.month, isSelected && styles.monthSelected]}>
                {month}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.bgCardAlt,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  scrollContent: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
    gap: SPACING.xs,
  },
  dateItem: {
    width: 56,
    height: 68,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  dateItemSelected: {
    backgroundColor: COLORS.accent,
  },
  dayName: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textDim,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  dayNum: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 24,
  },
  month: {
    fontSize: 10,
    color: COLORS.textDim,
  },
  textSelected: {
    color: COLORS.bg,
  },
  todayText: {
    color: COLORS.accent,
  },
  monthSelected: {
    color: COLORS.bg + 'CC',
  },
});
